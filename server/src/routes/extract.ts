import { Router, Request, Response } from 'express';
import { AIService } from '../services/aiService.js';
import type { AIProviderType } from '../types/index.js';

const router = Router();

const EXTRACT_SYSTEM_PROMPT = `你是需求抽取专家，擅长从非结构化文本中识别和提取用户诉求。

# 你的任务
分析用户输入的原始文本，提取出结构化的需求条目。

# 输入类型
- 微信聊天记录
- 会议纪要
- 客户原话
- 运营记录
- 或任何包含需求描述的文本

# 输出要求
返回一个 JSON 数组，每个元素是一条提取出的需求：
[
  {
    "title": "需求标题（简短描述）",
    "description": "原始诉求描述（完整保留原始描述）",
    "source_text": "从原始文本中提取的相关片段",
    "confidence": "高 | 中 | 低"
  }
]

# 提取规则
1. 如果文本只描述了一个需求，返回包含单个元素的数组
2. 如果文本描述了多个需求（常见于聊天记录），拆分为多条
3. 如果无法提取有效需求，仍然返回一条，confidence 标记为"低"，title 标注"信息不足"
4. title 应该简洁明了，不超过20字
5. description 应该完整保留原始诉求内容
6. source_text 应该是原始文本中与该需求相关的片段

# 注意事项
- 保持原意，不添加推测性内容
- 多个短句描述同一需求时，合并为一条
- 情绪化表达也要保留，但可以简化标题`;

interface ExtractedItem {
  title: string;
  description: string;
  source_text: string;
  confidence: '高' | '中' | '低';
}

router.post('/', async (req: Request, res: Response) => {
  try {
    const { text, config } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      res.status(400).json({ success: false, error: '文本内容不能为空' });
      return;
    }

    const { apiProvider, apiBaseUrl, apiKey, model } = req.app.locals.config;
    const providerType = (config?.providerType || apiProvider || 'openai-compatible') as AIProviderType;
    const baseUrl = config?.baseUrl || apiBaseUrl;
    const apiKeyOverride = config?.apiKey || apiKey;
    const modelOverride = config?.model || model;

    const service = new AIService({ providerType, baseUrl, apiKey: apiKeyOverride, model: modelOverride });

    const structuredResult = tryParseStructuredText(text);
    if (structuredResult) {
      res.json({
        success: true,
        data: structuredResult,
        mode: 'structured',
      });
      return;
    }

    const extractedItems = await extractWithAI(service, text);

    res.json({
      success: true,
      data: extractedItems,
      mode: 'non-structured',
    });
  } catch (error: any) {
    console.error('Extract error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

function tryParseStructuredText(text: string): ExtractedItem[] | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const titlePatterns = [
    /^(?:需求)?标题[：:]\s*(.+)/i,
    /^(?:需求)?名称[：:]\s*(.+)/i,
    /^标题[：:]\s*(.+)/i,
    /^name[：:]\s*(.+)/i,
  ];

  const descPatterns = [
    /^(?:需求)?描述[：:]\s*(.+)/i,
    /^描述[：:]\s*(.+)/i,
    /^description[：:]\s*(.+)/i,
    /^详情[：:]\s*(.+)/i,
    /^内容[：:]\s*(.+)/i,
  ];

  let title = '';
  let description = '';

  for (const line of lines) {
    if (!title) {
      for (const pattern of titlePatterns) {
        const match = line.match(pattern);
        if (match) {
          title = match[1].trim();
          break;
        }
      }
    }
    if (!description) {
      for (const pattern of descPatterns) {
        const match = line.match(pattern);
        if (match) {
          description = match[1].trim();
          break;
        }
      }
    }
    if (title && description) break;
  }

  if (title || description) {
    return [{
      title: title || '未识别标题',
      description: description || text,
      source_text: text,
      confidence: '高',
    }];
  }

  return null;
}

async function extractWithAI(service: AIService, text: string): Promise<ExtractedItem[]> {
  const messages = [
    { role: 'system' as const, content: EXTRACT_SYSTEM_PROMPT },
    { role: 'user' as const, content: `# 待处理文本\n\n${text}` },
  ];

  const response = await service.provider.chat(messages);
  return parseExtractResponse(response, text);
}

async function parseExtractResponse(response: string, originalText: string): Promise<ExtractedItem[]> {
  let jsonStr = response.trim();

  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim();
  }

  const firstBracket = jsonStr.indexOf('[');
  const lastBracket = jsonStr.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
    jsonStr = jsonStr.slice(firstBracket, lastBracket + 1);
  }

  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) {
      return parsed.map((item: any) => ({
        title: item.title || '未识别',
        description: item.description || '',
        source_text: item.source_text || '',
        confidence: ['高', '中', '低'].includes(item.confidence) ? item.confidence : '中',
      }));
    }
  } catch (parseError) {
    console.error('Parse extract response error:', parseError);
  }

  return [{
    title: '信息不足',
    description: originalText,
    source_text: originalText,
    confidence: '低',
  }];
}

export default router;