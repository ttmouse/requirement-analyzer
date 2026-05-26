import { Router, Request, Response } from 'express';
import { AIService, CURRENT_PROMPT_VERSION } from '../services/aiService.js';
import type { BatchAnalyzeRequest, AIProviderType, Principle } from '../types/index.js';
import {
  getAnalysisJob,
  getUploadRecord,
  getFieldMapping,
  getPendingDataRows,
  updateDataRowStatus,
  createAnalysisResult,
  updateAnalysisJobProgress,
  updateAnalysisJobStatus,
  getActivePrinciples,
  createPrincipleUsage,
} from '../services/database.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

class Semaphore {
  private queue: Array<() => void> = [];
  private running = 0;

  constructor(private limit: number) {}

  async acquire(): Promise<void> {
    if (this.running < this.limit) {
      this.running++;
      return;
    }
    await new Promise<void>((resolve) => this.queue.push(resolve));
  }

  release(): void {
    const next = this.queue.shift();
    if (next) {
      next();
    } else {
      this.running--;
    }
  }
}

/**
 * 根据诉求文本和模块，从 active 原则中选出最相关的前 N 条
 */
function selectPrinciples(
  allPrinciples: Principle[],
  requestText: string,
  requestModule?: string
): Principle[] {
  // 1. 基础过滤
  let candidates = allPrinciples.filter(p => {
    if (p.status !== 'active') return false;
    // 如果原则没有指定模块，视为通用原则
    if (!p.applicable_modules || p.applicable_modules.length === 0) return true;
    // 如果有模块信息，尝试匹配
    if (requestModule && p.applicable_modules.includes(requestModule)) return true;
    // 如果没有模块信息但有模块限制，不匹配
    if (!requestModule) return false;
    return false;
  });

  // 2. trigger_keywords 精确匹配加分
  const text = requestText.toLowerCase();
  candidates = candidates.map(p => {
    let score = p.priority;
    try {
      const keywords = typeof p.trigger_keywords === 'string'
        ? JSON.parse(p.trigger_keywords)
        : (p.trigger_keywords || []);
      for (const kw of keywords) {
        if (text.includes(kw.toLowerCase())) {
          score += 15;
        }
      }
    } catch {}
    return { ...p, _matchScore: score };
  });

  // 3. 按分数降序，取 Top 10
  candidates.sort((a, b) => (b as any)._matchScore - (a as any)._matchScore);
  return candidates.slice(0, 10);
}

router.post('/batch/start/:jobId', async (req: Request, res: Response) => {
  try {
    const jobId = req.params.jobId as string;

    const job = getAnalysisJob(jobId) as any;
    if (!job) {
      res.status(404).json({ success: false, error: '任务不存在' });
      return;
    }

    const { apiProvider, apiBaseUrl, apiKey, model, useDynamicPrompt } = req.app.locals.config;
    const providerType = (apiProvider || 'anthropic-compatible') as AIProviderType;

    const upload = getUploadRecord(job.upload_id) as any;
    if (!upload) {
      res.status(404).json({ success: false, error: '上传记录不存在' });
      return;
    }

    const pendingRows = getPendingDataRows(job.upload_id, 100) as any[];
    if (pendingRows.length === 0) {
      res.json({ success: true, message: '没有待分析的数据' });
      return;
    }

    const fieldMapping = getFieldMapping(job.upload_id) as any;
    const mapping = fieldMapping ? JSON.parse(fieldMapping.mapping) : null;

    const allActive = getActivePrinciples() as Principle[];

    updateAnalysisJobStatus(jobId, 'running');

    const service = new AIService({ providerType, baseUrl: apiBaseUrl, apiKey, model, useDynamicPrompt });
    const semaphore = new Semaphore(5);

    let completed = job.completed_count;
    let failed = job.failed_count;

    const processRow = async (row: any) => {
      await semaphore.acquire();

      try {
        const rawData = JSON.parse(row.raw_data);
        const description = mapping?.description_field
          ? rawData[mapping.description_field]
          : Object.values(rawData)[0];

        const context: Record<string, string> = {};
        const moduleField = mapping?.module_field;
        if (mapping?.title_field && rawData[mapping.title_field]) {
          context['标题'] = rawData[mapping.title_field];
        }
        if (mapping?.sourceColumn && rawData[mapping.sourceColumn]) {
          context['来源'] = rawData[mapping.sourceColumn];
        }
        if (mapping?.customerColumn && rawData[mapping.customerColumn]) {
          context['客户名称'] = rawData[mapping.customerColumn];
        }
        if (mapping?.roleColumn && rawData[mapping.roleColumn]) {
          context['用户角色'] = rawData[mapping.roleColumn];
        }
        if (moduleField && rawData[moduleField]) {
          context['业务模块'] = rawData[moduleField];
        }

        // 使用 selectPrinciples 精确选择相关原则
        const principlesToUse = selectPrinciples(
          allActive,
          String(description || ''),
          moduleField ? String(rawData[moduleField] || '') : undefined
        );
        const principlesSnapshot = principlesToUse.map(p => ({
          id: p.id,
          title: p.title,
          version: p.version,
        }));

        const analysis = await service.analyze(String(description || ''), context, principlesToUse);
        const resultId = uuidv4();
        createAnalysisResult(
          resultId,
          row.id,
          analysis,
          principlesToUse.map(p => p.id),
          principlesSnapshot,
          CURRENT_PROMPT_VERSION
        );

        // 记录原则使用情况
        for (const p of principlesToUse) {
          try {
            createPrincipleUsage({
              id: uuidv4(),
              principle_id: p.id,
              principle_version: p.version,
              analysis_id: resultId,
              project_name: upload.original_filename,
              trigger_type: 'auto',
            });
          } catch (e) {
            // 使用记录失败不影响主流程
          }
        }
        updateDataRowStatus(row.id, 'success');
        completed++;
      } catch (error: any) {
        updateDataRowStatus(row.id, 'failed', error.message);
        failed++;
      } finally {
        semaphore.release();
        updateAnalysisJobProgress(jobId, completed, failed);
      }
    };

    await Promise.all(pendingRows.map(processRow));

    const remainingPending = getPendingDataRows(job.upload_id, 1);
    if ((remainingPending as any[]).length === 0) {
      updateAnalysisJobStatus(jobId, 'completed');
    }

    res.json({
      success: true,
      stats: { total: job.total_count, completed, failed },
    });
  } catch (error: any) {
    console.error('Batch start error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/batch/status/:jobId', async (req: Request, res: Response) => {
  try {
    const jobId = req.params.jobId as string;

    const job = getAnalysisJob(jobId) as any;
    if (!job) {
      res.status(404).json({ success: false, error: '任务不存在' });
      return;
    }

    res.json({
      success: true,
      data: {
        id: job.id,
        uploadId: job.upload_id,
        status: job.status,
        totalCount: job.total_count,
        completedCount: job.completed_count,
        failedCount: job.failed_count,
        createdAt: job.created_at,
        updatedAt: job.updated_at,
      },
    });
  } catch (error: any) {
    console.error('Batch status error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;