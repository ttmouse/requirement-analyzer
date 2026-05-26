import { Router, Request, Response } from 'express';
import { AIService } from '../services/aiService.js';
import { getActivePrinciples } from '../services/database.js';
import type { AnalyzeRequest, AIProviderType, Principle } from '../types/index.js';

function selectPrinciplesSimple(
  allPrinciples: Principle[],
  requestText: string,
): Principle[] {
  const text = requestText.toLowerCase();
  let candidates = allPrinciples.filter(p => p.status === 'active');
  candidates = candidates.map(p => {
    let score = p.priority;
    try {
      const keywords = typeof p.trigger_keywords === 'string'
        ? JSON.parse(p.trigger_keywords)
        : (p.trigger_keywords || []);
      for (const kw of keywords) {
        if (text.includes(kw.toLowerCase())) score += 15;
      }
    } catch {}
    return { ...p, _matchScore: score };
  });
  candidates.sort((a, b) => (b as any)._matchScore - (a as any)._matchScore);
  return candidates.slice(0, 10);
}

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { originalRequest, context, config } = req.body as AnalyzeRequest;

    if (!originalRequest) {
      res.status(400).json({ success: false, error: '原始诉求不能为空' });
      return;
    }

    // Use config from request body or fall back to app defaults
    const { apiProvider, apiBaseUrl, apiKey: configApiKey, model: defaultModel, useDynamicPrompt } = req.app.locals.config;
    const providerType = (config?.providerType || apiProvider) as AIProviderType;
    const baseUrl = config?.baseUrl || apiBaseUrl;
    const apiKey = config?.apiKey || configApiKey;
    const model = config?.model || defaultModel;

    // 选择相关原则注入分析
    const allActive = getActivePrinciples() as Principle[];
    const principlesToUse = selectPrinciplesSimple(allActive, originalRequest);

    const service = new AIService({ providerType, baseUrl, apiKey, model, useDynamicPrompt });
    const result = await service.analyze(originalRequest, context, principlesToUse);

    res.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Analyze error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
