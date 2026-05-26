import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  getEvalCases, getEvalCase, createEvalCase, deleteEvalCase,
  getEvalRuns, createEvalRun,
} from '../services/database.js';

const router = Router();

// GET /api/eval — 列出所有 eval cases
router.get('/', async (_req: Request, res: Response) => {
  try {
    const cases = getEvalCases();
    res.json({ success: true, data: cases });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/eval/:id — 单条 eval case
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const ev = getEvalCase(req.params.id as string);
    if (!ev) { res.status(404).json({ success: false, error: 'Eval case 不存在' }); return; }
    res.json({ success: true, data: ev });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/eval — 创建 eval case
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, input_text, context, expected_findings, related_principle_ids, tags } = req.body;
    if (!title || !input_text) {
      res.status(400).json({ success: false, error: 'title 和 input_text 是必填字段' });
      return;
    }
    const id = uuidv4();
    createEvalCase({ id, title, input_text, context, expected_findings, related_principle_ids, tags });
    res.json({ success: true, data: { id } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/eval/:id — 删除 eval case
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    deleteEvalCase(req.params.id as string);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/eval/:id/runs — 列出某 case 的所有 eval runs
router.get('/:id/runs', async (req: Request, res: Response) => {
  try {
    const runs = getEvalRuns(req.params.id as string);
    res.json({ success: true, data: runs });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/eval/:id/run — 手动触发 eval run（记录 run，不实际调 AI）
router.post('/:id/run', async (req: Request, res: Response) => {
  try {
    const ev = getEvalCase(req.params.id as string);
    if (!ev) { res.status(404).json({ success: false, error: 'Eval case 不存在' }); return; }
    const id = uuidv4();
    createEvalRun({ id, eval_case_id: req.params.id as string, status: 'pending' });
    res.json({ success: true, data: { id } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
