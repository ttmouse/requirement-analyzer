import { Router, Request, Response } from 'express';
import { createProvider } from '../providers/index.js';
import type { AIProviderType } from '../types/index.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { apiProvider, apiBaseUrl, apiKey, model } = req.app.locals.config;

  try {
    const provider = createProvider(
      apiProvider as AIProviderType,
      apiBaseUrl,
      apiKey,
      model
    );

    const response = await provider.chat(
      [{ role: 'user', content: 'Hello' }],
      { max_tokens: 10 }
    );

    res.json({
      status: 'ok',
      provider: apiProvider,
      model,
      connected: true,
    });
  } catch (error: any) {
    res.json({
      status: 'ok',
      provider: apiProvider,
      model,
      connected: false,
      error: error.message,
    });
  }
});

export default router;