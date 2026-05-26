import { createProvider } from '../providers/index.js';
import type { AnalysisResult, ChatMessage, AIProviderType, AIProvider, Principle } from '../types/index.js';
import { PromptGenerator, FALLBACK_SYSTEM_PROMPT } from './promptGenerator.js';
import { logAnalysis } from './analysisLogger.js';

export const CURRENT_PROMPT_VERSION = '2.0.0-dynamic';

export interface AIServiceConfig {
  providerType: AIProviderType;
  baseUrl: string;
  apiKey: string;
  model: string;
  /** 是否启用动态提示词生成（从 smart_mapping.md 生成） */
  useDynamicPrompt?: boolean;
}

export class AIService {
  public provider: AIProvider;
  private useDynamicPrompt: boolean;
  private promptGenerator: PromptGenerator | null = null;

  constructor(config: AIServiceConfig) {
    this.provider = createProvider(config.providerType, config.baseUrl, config.apiKey, config.model);
    this.useDynamicPrompt = config.useDynamicPrompt ?? true;

    if (this.useDynamicPrompt) {
      this.promptGenerator = new PromptGenerator(this.provider);
    }
  }

  async analyze(
    originalRequest: string,
    context?: Record<string, string>,
    principles?: Principle[],
    /** 可选的请求标识，用于日志跟踪 */
    requestId?: string
  ): Promise<AnalysisResult> {
    const startTime = Date.now();
    let mode: 'dynamic' | 'static' = 'static';
    let mdVersion = 'none';
    let systemPrompt = FALLBACK_SYSTEM_PROMPT;

    // ── 第 1 步：动态生成系统提示词 ──
    if (this.useDynamicPrompt && this.promptGenerator) {
      try {
        const genResult = await this.promptGenerator.generate(originalRequest, context);
        systemPrompt = genResult.prompt;
        mdVersion = genResult.mdVersion;
        mode = 'dynamic';
        console.log(`[AIService] Dynamic prompt generated (mdVersion=${mdVersion.slice(0, 12)}...)`);
      } catch (err) {
        console.error('[AIService] Prompt generation error, using fallback:', err);
        // keep default systemPrompt
      }
    }

    // ── 第 2 步：用生成的提示词执行分析 ──
    const messages = this.buildMessages(systemPrompt, originalRequest, context, principles);

    let response: string;
    let parseSuccess = true;
    let result: AnalysisResult;

    try {
      response = await this.provider.chat(messages);
      result = this.parseResponse(response);
    } catch (err: any) {
      response = err.message || 'Unknown error';
      parseSuccess = false;

      // 记录失败日志
      const duration = Date.now() - startTime;
      logAnalysis({
        timestamp: new Date().toISOString(),
        inputPreview: originalRequest.slice(0, 200),
        generatedPromptPreview: systemPrompt.slice(0, 300),
        outputPreview: response.slice(0, 200),
        outputLength: response.length,
        durationMs: duration,
        success: false,
        mdVersion,
        mode,
        error: err.message,
      });

      throw err;
    }

    // ── 第 3 步：记录成功日志 ──
    const duration = Date.now() - startTime;
    logAnalysis({
      timestamp: new Date().toISOString(),
      inputPreview: originalRequest.slice(0, 200),
      generatedPromptPreview: systemPrompt.slice(0, 300),
      outputPreview: JSON.stringify(result).slice(0, 200),
      outputLength: response.length,
      durationMs: duration,
      success: true,
      mdVersion,
      mode,
    });

    console.log(`[AIService] Analysis complete: ${result.request_type} | ${result.priority} | ${duration}ms`);

    return result;
  }

  private buildMessages(
    systemPrompt: string,
    originalRequest: string,
    context?: Record<string, string>,
    principles?: Principle[]
  ): ChatMessage[] {
    let userPrompt = `# 待分析诉求\n\n原始诉求: ${originalRequest}`;

    if (context && Object.keys(context).length > 0) {
      const entries = Object.entries(context)
        .filter(([, v]) => v && v.trim())
        .map(([k, v]) => `- ${k}: ${v}`)
        .join('\n');
      if (entries) {
        userPrompt += `\n\n## 上下文信息\n${entries}`;
      }
    }

    if (principles && principles.length > 0) {
      const principlesText = principles.map((p, i) => {
        let text = `\n### 原则 ${i + 1}: ${p.title}\n${p.content}`;
        if (p.positive_examples && p.positive_examples.length > 0) {
          text += `\n正面案例: ${p.positive_examples.join('; ')}`;
        }
        if (p.negative_examples && p.negative_examples.length > 0) {
          text += `\n反面案例: ${p.negative_examples.join('; ')}`;
        }
        // 格式化 checklist
        let checklistStr = '';
        const checklist = typeof p.checklist === 'string'
          ? (() => { try { return JSON.parse(p.checklist); } catch { return []; } })()
          : (p.checklist || []);
        if (checklist.length > 0) {
          checklistStr = '\n📋 检查清单：';
          for (const item of checklist) {
            const question = typeof item === 'string' ? item : (item.question || '');
            const expected = typeof item === 'string' ? '' : (item.expected || '');
            checklistStr += `\n- [ ] ${question}${expected ? `（期望: ${expected}）` : ''}`;
          }
        }
        text += checklistStr;
        return text;
      }).join('\n');

      if (principlesText) {
        userPrompt += `\n\n## 需求判断原则库${principlesText}`;
      }
    }

    userPrompt += `

## 输出格式
请返回以下 JSON 格式（必须严格是合法 JSON）：
{
  "summary": "一句话压缩原始诉求，不改变含义",
  "request_type": "诉求类型",
  "is_real_requirement": "是 | 否 | 不确定",
  "solution_pollution_level": "无 | 低 | 中 | 高",
  "real_problem": "背后真实问题",
  "business_goal": "业务目标",
  "business_module": "所属业务模块",
  "affected_roles": ["影响对象列表"],
  "priority": "P0 | P1 | P2 | P3 | 暂不处理",
  "priority_reason": "优先级理由",
  "handling_suggestion": "处理建议",
  "follow_up_questions": ["追问问题列表，没有则空数组"],
  "product_judgement": "产品经理视角的判断",
  "risk_warning": ["风险提示列表"],
  "next_step": ["建议下一步动作列表"],
  "principles_compliance": [
    {"principle_id": "原则ID(如果有引用)", "applied": true, "reason": "分析中参考了该原则的判断标准"}
  ]
}`;

    return [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];
  }

  private parseResponse(response: string): AnalysisResult {
    let jsonStr = response.trim();

    const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (codeBlockMatch) {
      jsonStr = codeBlockMatch[1].trim();
    }

    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = jsonStr.slice(firstBrace, lastBrace + 1);
    }

    try {
      return JSON.parse(jsonStr);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Response was:', jsonStr.slice(0, 500));

      const fixed = this.fixJson(jsonStr);
      if (fixed) {
        try {
          return JSON.parse(fixed);
        } catch {}
      }

      throw new Error('无法解析 AI 输出为 JSON');
    }
  }

  private fixJson(str: string): string | null {
    let s = str.replace(/[\x00-\x1F\x7F]/g, '');

    s = s.trim();
    if (!s.startsWith('{')) {
      const idx = s.indexOf('{');
      if (idx !== -1) s = s.substring(idx);
    }
    if (!s.endsWith('}')) {
      const idx = s.lastIndexOf('}');
      if (idx !== -1) s = s.substring(0, idx + 1);
    }

    s = s.replace(/,\s*([\]}])/g, '$1');
    s = s.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');
    s = s.replace(/: "([^"]*)"([^",\s\]}])/g, ': "$1"$2');

    try {
      JSON.parse(s);
      return s;
    } catch {
      return null;
    }
  }
}
