import { Router, Request, Response } from 'express';
import {
  createUploadRecord,
  createFieldMapping,
  createDataRow,
  getUploadRecord,
  getFieldMapping,
  getDataRows,
  getPendingDataRows,
  updateDataRowStatus,
  createAnalysisResult,
  deleteAnalysisResult,
  getAnalysisResult,
  createAnalysisJob,
  getAnalysisJob,
  getAnalysisJobByUpload,
  updateAnalysisJobProgress,
  updateAnalysisJobStatus,
  deleteUploadData,
} from '../services/database.js';
import { AIService } from '../services/aiService.js';
import { v4 as uuidv4 } from 'uuid';
import type { AIProviderType, FieldMapping } from '../types/index.js';

const router = Router();

router.post('/upload', async (req: Request, res: Response) => {
  try {
    const { filename, originalFilename, rowCount, columns, data } = req.body;

    if (!filename || !originalFilename || !rowCount || !columns || !data) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }

    const uploadId = uuidv4();

    createUploadRecord(uploadId, filename, originalFilename, rowCount, columns);

    for (let i = 0; i < data.length; i++) {
      const rowId = uuidv4();
      createDataRow(rowId, uploadId, i, data[i]);
    }

    res.json({ success: true, data: { uploadId, rowCount } });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/upload/:uploadId', async (req: Request, res: Response) => {
  try {
    const uploadId = req.params.uploadId as string;

    const upload = getUploadRecord(uploadId) as any;
    if (!upload) {
      res.status(404).json({ success: false, error: '上传记录不存在' });
      return;
    }

    const fieldMapping = getFieldMapping(uploadId) as any;
    const rows = getDataRows(uploadId) as any[];

    const dataWithAnalysis = rows.map((row: any) => {
      const rawData = JSON.parse(row.raw_data);
      const analysisResult = row.status === 'success' ? getAnalysisResult(row.id) : null;

      return {
        id: row.id,
        rowIndex: row.row_index,
        status: row.status,
        errorMessage: row.error_message,
        rawData,
        analysis: analysisResult ? JSON.parse((analysisResult as any).analysis_data) : null,
        principlesUsed: analysisResult ? JSON.parse((analysisResult as any).principles_used || '[]') : null,
        principlesSnapshot: analysisResult ? JSON.parse((analysisResult as any).principles_snapshot || 'null') : null,
        promptVersion: analysisResult ? (analysisResult as any).prompt_version : null,
      };
    });

    res.json({
      success: true,
      data: {
        upload: {
          id: upload.id,
          filename: upload.filename,
          originalFilename: upload.original_filename,
          rowCount: upload.row_count,
          columns: JSON.parse(upload.columns),
          createdAt: upload.created_at,
        },
        fieldMapping: fieldMapping ? JSON.parse(fieldMapping.mapping) : null,
        rows: dataWithAnalysis,
      },
    });
  } catch (error: any) {
    console.error('Get upload error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/upload/:uploadId/mapping', async (req: Request, res: Response) => {
  try {
    const uploadId = req.params.uploadId as string;
    const { mapping, isAiRecommended } = req.body;

    if (!mapping || !mapping.description_field) {
      res.status(400).json({ success: false, error: 'description_field 是必填字段' });
      return;
    }

    const upload = getUploadRecord(uploadId);
    if (!upload) {
      res.status(404).json({ success: false, error: '上传记录不存在' });
      return;
    }

    const mappingId = uuidv4();
    createFieldMapping(mappingId, uploadId, mapping, isAiRecommended || false);

    req.app.locals.fieldMapping = mapping;

    res.json({ success: true, data: { mappingId } });
  } catch (error: any) {
    console.error('Save mapping error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/upload/:uploadId/columns', async (req: Request, res: Response) => {
  try {
    const uploadId = req.params.uploadId as string;

    const upload = getUploadRecord(uploadId) as any;
    if (!upload) {
      res.status(404).json({ success: false, error: '上传记录不存在' });
      return;
    }

    const columns = JSON.parse(upload.columns);

    const validColumns = columns.filter((col: string) => {
      if (!col || col.trim() === '') return false;
      if (col.startsWith('Unnamed:')) return false;
      return true;
    });

    const columnSuggestions = {
      description_field: validColumns.find((c: string) =>
        ['description', '描述', '诉求', '原始诉求', '需求', '用户反馈', '反馈内容', '内容'].includes(c)
      ) || validColumns[0] || '',
      title_field: validColumns.find((c: string) =>
        ['title', '标题', '主题', '名称', 'name'].includes(c)
      ) || '',
      module_field: validColumns.find((c: string) =>
        ['module', '模块', '业务模块', '所属模块', 'category', '分类'].includes(c)
      ) || '',
      status_field: validColumns.find((c: string) =>
        ['status', '状态', '进度'].includes(c)
      ) || '',
      priority_field: validColumns.find((c: string) =>
        ['priority', '优先级', '重要程度', '紧急程度'].includes(c)
      ) || '',
      owner_field: validColumns.find((c: string) =>
        ['owner', '负责人', ' assignee', '处理人'].includes(c)
      ) || '',
      created_at_field: validColumns.find((c: string) =>
        ['created', '创建时间', '创建日期', 'date', '时间'].includes(c)
      ) || '',
      url_field: validColumns.find((c: string) =>
        ['url', '链接', 'link', '地址', 'uri'].includes(c)
      ) || '',
    };

    res.json({ success: true, data: { columns: validColumns, suggestions: columnSuggestions } });
  } catch (error: any) {
    console.error('Get columns error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/upload/:uploadId', async (req: Request, res: Response) => {
  try {
    const uploadId = req.params.uploadId as string;

    const upload = getUploadRecord(uploadId);
    if (!upload) {
      res.status(404).json({ success: false, error: '上传记录不存在' });
      return;
    }

    deleteUploadData(uploadId);

    res.json({ success: true });
  } catch (error: any) {
    console.error('Delete upload error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/jobs', async (req: Request, res: Response) => {
  try {
    const { uploadId } = req.body;

    if (!uploadId) {
      res.status(400).json({ success: false, error: 'uploadId 是必填参数' });
      return;
    }

    const upload = getUploadRecord(uploadId) as any;
    if (!upload) {
      res.status(404).json({ success: false, error: '上传记录不存在' });
      return;
    }

    const existingJob = getAnalysisJobByUpload(uploadId) as any;
    if (existingJob && ['pending', 'running'].includes(existingJob.status)) {
      res.json({ success: true, data: { jobId: existingJob.id, status: existingJob.status } });
      return;
    }

    const jobId = uuidv4();
    createAnalysisJob(jobId, uploadId, upload.row_count);

    res.json({ success: true, data: { jobId } });
  } catch (error: any) {
    console.error('Create job error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/jobs/:jobId', async (req: Request, res: Response) => {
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
    console.error('Get job error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
