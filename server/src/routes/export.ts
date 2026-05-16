import { Router, Request, Response } from 'express';
import {
  getUploadRecord,
  getFieldMapping,
  getDataRows,
  getAnalysisResult,
  createExportRecord,
} from '../services/database.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.get('/:uploadId', async (req: Request, res: Response) => {
  try {
    const uploadId = req.params.uploadId as string;

    const upload = getUploadRecord(uploadId) as any;
    if (!upload) {
      res.status(404).json({ success: false, error: '上传记录不存在' });
      return;
    }

    const fieldMapping = getFieldMapping(uploadId) as any;
    const mapping = fieldMapping ? JSON.parse(fieldMapping.mapping) : null;

    const rows = getDataRows(uploadId) as any[];

    const exportFields = [
      'ID',
      '标题',
      '原始诉求',
      '诉求类型',
      '是否是真需求',
      '方案污染程度',
      '背后真实问题',
      '业务目标',
      '所属业务模块',
      '影响对象',
      '优先级建议',
      '优先级理由',
      '处理建议',
      '追问问题',
      '产品判断说明',
      '风险提示',
      '建议下一步',
      '来源',
      '客户名称',
      '用户角色',
      '状态',
      '优先级',
      '负责人',
      '创建时间',
      '链接',
    ];

    const exportData = rows.map((row: any) => {
      const rawData = JSON.parse(row.raw_data);
      const analysis = row.status === 'success' ? getAnalysisResult(row.id) : null;
      const a = analysis ? JSON.parse((analysis as any).analysis_data) : null;

      const rowData: Record<string, any> = {
        ID: row.row_index + 1,
        标题: mapping?.title_field ? rawData[mapping.title_field] : '',
        原始诉求: mapping?.description_field ? rawData[mapping.description_field] : rawData.description || '',
        诉求类型: a?.request_type || '',
        是否是真需求: a?.is_real_requirement || '',
        方案污染程度: a?.solution_pollution_level || '',
        背后真实问题: a?.real_problem || '',
        业务目标: a?.business_goal || '',
        所属业务模块: a?.business_module || '',
        影响对象: a?.affected_roles?.join(', ') || '',
        优先级建议: a?.priority || '',
        优先级理由: a?.priority_reason || '',
        处理建议: a?.handling_suggestion || '',
        追问问题: a?.follow_up_questions?.join('\n') || '',
        产品判断说明: a?.product_judgement || '',
        风险提示: a?.risk_warning?.join('\n') || '',
        建议下一步: a?.next_step?.join('\n') || '',
        来源: mapping?.sourceColumn ? rawData[mapping.sourceColumn] : '',
        客户名称: mapping?.customerColumn ? rawData[mapping.customerColumn] : '',
        用户角色: mapping?.roleColumn ? rawData[mapping.roleColumn] : '',
        状态: row.status,
        优先级: mapping?.priority_field ? rawData[mapping.priority_field] : '',
        负责人: mapping?.owner_field ? rawData[mapping.owner_field] : '',
        创建时间: mapping?.created_at_field ? rawData[mapping.created_at_field] : '',
        链接: mapping?.url_field ? rawData[mapping.url_field] : '',
      };

      return rowData;
    });

    const exportId = uuidv4();
    const filename = `诉求分析结果_${new Date().toISOString().slice(0, 10)}.xlsx`;
    createExportRecord(exportId, uploadId, filename, exportData.length);

    res.json({
      success: true,
      data: {
        exportId,
        filename,
        rowCount: exportData.length,
        fields: exportFields,
        data: exportData,
      },
    });
  } catch (error: any) {
    console.error('Export error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
