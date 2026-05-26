import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import analyzeRouter from './routes/analyze.js';
import batchRouter from './routes/batch.js';
import uploadRouter from './routes/upload.js';
import exportRouter from './routes/export.js';
import extractRouter from './routes/extract.js';
import healthRouter from './routes/health.js';
import principlesRouter from './routes/principles.js';
import evalRouter from './routes/eval.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 45218;

app.locals.config = {
  apiProvider: (process.env.AI_PROVIDER as any) || 'anthropic-compatible',
  apiBaseUrl: process.env.AI_BASE_URL || 'https://api.minimax.io/anthropic',
  apiKey: process.env.AI_API_KEY || '',
  model: process.env.AI_MODEL || 'MiniMax-M2.7',
  // 动态提示词：从 smart_mapping.md 生成分析提示词
  useDynamicPrompt: process.env.USE_DYNAMIC_PROMPT !== 'false',
};

app.locals.fieldMapping = null;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.use('/api/analyze', analyzeRouter);
app.use('/api/batch', batchRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/export', exportRouter);
app.use('/api/extract', extractRouter);
app.use('/api/health', healthRouter);
app.use('/api/principles', principlesRouter);
app.use('/api/eval', evalRouter);

app.get('/', (req, res) => {
  res.json({
    name: 'Requirement Analyzer API',
    version: '2.0.0',
    endpoints: [
      'POST /api/upload - Upload file data',
      'GET /api/upload/:uploadId - Get upload with rows',
      'POST /api/upload/:uploadId/mapping - Save field mapping',
      'GET /api/upload/:uploadId/columns - Get columns with suggestions',
      'DELETE /api/upload/:uploadId - Delete upload',
      'POST /api/jobs - Create analysis job',
      'GET /api/jobs/:jobId - Get job status',
      'POST /api/batch/start/:jobId - Start batch analysis',
      'GET /api/batch/status/:jobId - Get batch status',
      'POST /api/analyze - Analyze single request',
      'POST /api/analyze/:rowId - Analyze single row',
      'GET /api/export/:uploadId - Export to Excel',
      'GET /api/health - Health check',
    ],
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`AI Provider: ${app.locals.config.apiProvider}`);
  console.log(`AI Base URL: ${app.locals.config.apiBaseUrl}`);
  console.log(`AI Model: ${app.locals.config.model}`);
});
