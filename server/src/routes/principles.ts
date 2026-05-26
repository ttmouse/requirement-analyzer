import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import {
  getPrinciples,
  getPrinciple,
  getActivePrinciples,
  createPrinciple,
  updatePrinciple,
  deletePrinciple,
  batchUpdatePrinciples,
  getCandidates,
  approveCandidate,
  rejectCandidate,
} from '../services/database.js';

const router = Router();

const CURRENT_PROMPT_VERSION = '1.0.0';
const SHARED_PRINCIPLES_PATH = '/Users/douba/Projects/requirement-analyzer/principles.json';

router.get('/', async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const principles = status ? getPrinciples(status as string) : getPrinciples();
    res.json({ success: true, data: principles });
  } catch (error: any) {
    console.error('Get principles error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/active', async (req: Request, res: Response) => {
  try {
    const principles = getActivePrinciples();
    res.json({ success: true, data: principles });
  } catch (error: any) {
    console.error('Get active principles error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/candidates', async (req: Request, res: Response) => {
  try {
    const candidates = getCandidates();
    res.json({ success: true, data: candidates });
  } catch (error: any) {
    console.error('Get candidates error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.patch('/:id/approve-candidate', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { notes } = req.body;
    const result = approveCandidate(id, notes);
    if (result.changes === 0) {
      res.status(404).json({ success: false, error: '候选原则不存在或已被处理' });
      return;
    }
    syncToSharedFile();
    res.json({ success: true });
  } catch (error: any) {
    console.error('Approve candidate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.patch('/:id/reject-candidate', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { reason } = req.body;
    if (!reason) {
      res.status(400).json({ success: false, error: '拒绝理由不能为空' });
      return;
    }
    const result = rejectCandidate(id, reason);
    if (result.changes === 0) {
      res.status(404).json({ success: false, error: '候选原则不存在或已被处理' });
      return;
    }
    syncToSharedFile();
    res.json({ success: true });
  } catch (error: any) {
    console.error('Reject candidate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/version', async (req: Request, res: Response) => {
  res.json({ success: true, data: { version: CURRENT_PROMPT_VERSION } });
});

router.get('/export', async (req: Request, res: Response) => {
  try {
    syncToSharedFile();
    res.json({ success: true, path: SHARED_PRINCIPLES_PATH });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/export/markdown', async (req: Request, res: Response) => {
  try {
    const principles = getActivePrinciples() as any[];
    const lines: string[] = [];
    lines.push('# 产品设计原则库\n');
    for (const p of principles) {
      lines.push(`## ${p.title}`);
      lines.push('');
      lines.push(`**优先级**: ${p.priority} | **状态**: ${p.status} | **版本**: v${p.version}`);
      lines.push('');
      lines.push(p.content || '');
      lines.push('');
      if (p.tags && p.tags !== '[]') {
        const tags = JSON.parse(p.tags);
        if (tags.length > 0) lines.push(`标签: ${tags.join(', ')}`);
      }
      lines.push('---');
      lines.push('');
    }
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.send(lines.join('\n'));
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/export/prompt', async (req: Request, res: Response) => {
  try {
    const principles = getActivePrinciples() as any[];
    const lines: string[] = [];
    lines.push('# 以下是你需要遵守的产品设计原则\n');
    for (let i = 0; i < principles.length; i++) {
      const p = principles[i];
      lines.push(`## 原则 ${i + 1}: ${p.title}`);
      lines.push(p.content || '');
      lines.push('');
      if (p.positive_examples && p.positive_examples !== '[]') {
        const ex = JSON.parse(p.positive_examples);
        if (ex.length > 0) lines.push(`正面案例: ${ex.join('; ')}`);
      }
      if (p.negative_examples && p.negative_examples !== '[]') {
        const ex = JSON.parse(p.negative_examples);
        if (ex.length > 0) lines.push(`反面案例: ${ex.join('; ')}`);
      }
      lines.push('');
    }
    lines.push('---');
    lines.push('请严格遵循以上原则进行产品分析。');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(lines.join('\n'));
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const principle = getPrinciple(id);
    if (!principle) {
      res.status(404).json({ success: false, error: '原则不存在' });
      return;
    }
    res.json({ success: true, data: principle });
  } catch (error: any) {
    console.error('Get principle error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, content, applicable_modules, applicable_scenarios, positive_examples, negative_examples, priority, status, level, scope_projects, scope_business_domains, scope_endpoint_types, scope_user_roles, scope_review_dimensions, tags, conditions, review_questions } = req.body;

    if (!title || !content) {
      res.status(400).json({ success: false, error: 'title 和 content 是必填字段' });
      return;
    }

    const id = uuidv4();
    createPrinciple({
      id,
      title,
      content,
      applicable_modules: applicable_modules || [],
      applicable_scenarios: applicable_scenarios || [],
      positive_examples: positive_examples || [],
      negative_examples: negative_examples || [],
      priority: priority || 50,
      status: status || 'draft',
      level: level || 'global',
      scope_projects: scope_projects || [],
      scope_business_domains: scope_business_domains || [],
      scope_endpoint_types: scope_endpoint_types || [],
      scope_user_roles: scope_user_roles || [],
      scope_review_dimensions: scope_review_dimensions || [],
      tags: tags || [],
      conditions: conditions || '',
      review_questions: review_questions || [],
    });

    syncToSharedFile();
    res.json({ success: true, data: { id } });
  } catch (error: any) {
    console.error('Create principle error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/batch', async (req: Request, res: Response) => {
  try {
    const { principles } = req.body;

    if (!Array.isArray(principles)) {
      res.status(400).json({ success: false, error: 'principles 必须是数组' });
      return;
    }

    const createdIds: string[] = [];
    const errors: string[] = [];

    for (let i = 0; i < principles.length; i++) {
      const p = principles[i];
      if (!p.title || !p.content) {
        errors.push(`第 ${i + 1} 条：缺少 title 或 content`);
        continue;
      }

      const id = uuidv4();
      createPrinciple({
        id,
        title: p.title,
        content: p.content,
        applicable_modules: p.applicable_modules || [],
        applicable_scenarios: p.applicable_scenarios || [],
        positive_examples: p.positive_examples || [],
        negative_examples: p.negative_examples || [],
        priority: p.priority || 50,
        status: p.status || 'draft',
        level: p.level || 'global',
        scope_projects: p.scope_projects || [],
        scope_business_domains: p.scope_business_domains || [],
        scope_endpoint_types: p.scope_endpoint_types || [],
        scope_user_roles: p.scope_user_roles || [],
        scope_review_dimensions: p.scope_review_dimensions || [],
        tags: p.tags || [],
        conditions: p.conditions || '',
        review_questions: p.review_questions || [],
      });
      createdIds.push(id);
    }

    syncToSharedFile();
    res.json({
      success: true,
      data: {
        created: createdIds.length,
        ids: createdIds,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error: any) {
    console.error('Batch create principles error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const existing = getPrinciple(id);
    if (!existing) {
      res.status(404).json({ success: false, error: '原则不存在' });
      return;
    }

    const { title, content, applicable_modules, applicable_scenarios, positive_examples, negative_examples, priority, status, level, scope_projects, scope_business_domains, scope_endpoint_types, scope_user_roles, scope_review_dimensions, tags, conditions, review_questions } = req.body;

    updatePrinciple(id, {
      title,
      content,
      applicable_modules,
      applicable_scenarios,
      positive_examples,
      negative_examples,
      priority,
      status,
      level,
      scope_projects,
      scope_business_domains,
      scope_endpoint_types,
      scope_user_roles,
      scope_review_dimensions,
      tags,
      conditions,
      review_questions,
    });

    syncToSharedFile();
    res.json({ success: true });
  } catch (error: any) {
    console.error('Update principle error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    if (!status || !['draft', 'pending_review', 'active', 'inactive'].includes(status)) {
      res.status(400).json({ success: false, error: '无效的 status 值' });
      return;
    }

    const existing = getPrinciple(id);
    if (!existing) {
      res.status(404).json({ success: false, error: '原则不存在' });
      return;
    }

    updatePrinciple(id, { status });
    syncToSharedFile();
    res.json({ success: true });
  } catch (error: any) {
    console.error('Update principle status error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.patch('/batch', async (req: Request, res: Response) => {
  try {
    const { ids, level, scope_projects } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({ success: false, error: 'ids 必须是非空数组' });
      return;
    }

    if (level !== undefined && !['global', 'project'].includes(level)) {
      res.status(400).json({ success: false, error: 'level 必须是 global 或 project' });
      return;
    }

    const updates: { level?: string; scope_projects?: string[] } = {};
    if (level !== undefined) updates.level = level;
    if (scope_projects !== undefined) updates.scope_projects = scope_projects;

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ success: false, error: '至少需要提供 level 或 scope_projects' });
      return;
    }

    const result = batchUpdatePrinciples(ids, updates);
    syncToSharedFile();
    res.json({ success: true, data: { updated: result.updated } });
  } catch (error: any) {
    console.error('Batch update principles error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const existing = getPrinciple(id);
    if (!existing) {
      res.status(404).json({ success: false, error: '原则不存在' });
      return;
    }

    deletePrinciple(id);
    syncToSharedFile();
    res.json({ success: true });
  } catch (error: any) {
    console.error('Delete principle error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

function syncToSharedFile() {
  const principles = getPrinciples();
  const dir = path.dirname(SHARED_PRINCIPLES_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const data = {
    version: '1.0.0',
    last_updated: new Date().toISOString(),
    principles,
  };
  fs.writeFileSync(SHARED_PRINCIPLES_PATH, JSON.stringify(data, null, 2));
}

export default router;