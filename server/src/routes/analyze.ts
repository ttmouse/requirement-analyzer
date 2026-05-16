import { Router, Request, Response } from 'express';
import { AIService } from '../services/aiService.js';
import type { AnalyzeRequest, AIProviderType } from '../types/index.js';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { originalRequest, context, config } = req.body as AnalyzeRequest;

    if (!originalRequest) {
      res.status(400).json({ success: false, error: '原始诉求不能为空' });
      return;
    }

    // Use config from request body or fall back to app defaults
    const { apiProvider, apiBaseUrl, apiKey: configApiKey, model: defaultModel } = req.app.locals.config;
    const providerType = (config?.providerType || apiProvider) as AIProviderType;
    const baseUrl = config?.baseUrl || apiBaseUrl;
    const apiKey = config?.apiKey || configApiKey;
    const model = config?.model || defaultModel;

    const service = new AIService({ providerType, baseUrl, apiKey, model });
    const result = await service.analyze(originalRequest, context);

    res.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Analyze error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
