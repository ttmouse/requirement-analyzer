import { createProvider } from '../providers/index.js';
import type { AnalysisResult, ChatMessage, AIProviderType, AIProvider, Principle } from '../types/index.js';

const SYSTEM_PROMPT = `你是资深产品经理，擅长分析用户诉求、识别真实需求、还原业务问题。

# 核心能力
1. 区分"问题"和"解决方案" - 用户往往提出方案而非问题
2. 识别诉求类型 - 产品问题、运营问题、培训问题、个例问题
3. 还原真实需求 - 把表层表达还原为深层业务目标
4. 判断是否应进入产品需求池

# 诉求类型定义
- 真实需求：真正的产品功能缺失或体验问题
- 方案式诉求：用户提出了解决方案但没说明原问题
- 问题反馈：系统缺陷或故障
- 使用疑问：不知道怎么使用
- 培训问题：需要培训才能解决
- 运营问题：运营流程或策略导致
- 个例问题：只影响个别用户
- 重复需求：已有解决方案
- 情绪抱怨：情绪发泄而非实际问题
- 信息不足：无法判断需要更多信息
- 其他：无法归类

# 方案污染程度定义
- 无：用户只描述问题或期望
- 低：顺带提了解决方案
- 中：主要在说解决方案
- 高：整个诉求就是方案

# 输出要求
- 严格返回 JSON 格式，不要包含其他文字
- 所有字段必须填写，没有则填"待确认"
- 追问问题必须具体，不要空泛`;

export const CURRENT_PROMPT_VERSION = '1.0.0';

export class AIService {
  public provider: AIProvider;

  constructor(config: {
    providerType: AIProviderType;
    baseUrl: string;
    apiKey: string;
    model: string;
  }) {
    this.provider = createProvider(config.providerType, config.baseUrl, config.apiKey, config.model);
  }

  async analyze(
    originalRequest: string,
    context?: Record<string, string>,
    principles?: Principle[]
  ): Promise<AnalysisResult> {
    const messages = this.buildMessages(originalRequest, context, principles);
    const response = await this.provider.chat(messages);
    return this.parseResponse(response);
  }

  private buildMessages(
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
        return text;
      }).join('\n');

      userPrompt += `\n\n## 需求判断原则库${principlesText}`;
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
  "next_step": ["建议下一步动作列表"]
}`;

    return [
      { role: 'system', content: SYSTEM_PROMPT },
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
