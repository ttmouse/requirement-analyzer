import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../data/requirement-analyzer.db');

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS upload_records (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    row_count INTEGER NOT NULL,
    columns TEXT NOT NULL,
    source_type TEXT NOT NULL DEFAULT 'excel',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS field_mappings (
    id TEXT PRIMARY KEY,
    upload_id TEXT NOT NULL,
    mapping TEXT NOT NULL,
    is_ai_recommended INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (upload_id) REFERENCES upload_records(id)
  );

  CREATE TABLE IF NOT EXISTS data_rows (
    id TEXT PRIMARY KEY,
    upload_id TEXT NOT NULL,
    row_index INTEGER NOT NULL,
    raw_data TEXT NOT NULL,
    source_text TEXT,
    source_type TEXT NOT NULL DEFAULT 'excel',
    status TEXT NOT NULL DEFAULT 'pending',
    error_message TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (upload_id) REFERENCES upload_records(id)
  );

  CREATE TABLE IF NOT EXISTS analysis_results (
    id TEXT PRIMARY KEY,
    row_id TEXT NOT NULL,
    analysis_data TEXT NOT NULL,
    principles_used TEXT,
    principles_snapshot TEXT,
    prompt_version TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (row_id) REFERENCES data_rows(id)
  );

  CREATE TABLE IF NOT EXISTS export_records (
    id TEXT PRIMARY KEY,
    upload_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    row_count INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (upload_id) REFERENCES upload_records(id)
  );

  CREATE TABLE IF NOT EXISTS analysis_jobs (
    id TEXT PRIMARY KEY,
    upload_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    total_count INTEGER NOT NULL DEFAULT 0,
    completed_count INTEGER NOT NULL DEFAULT 0,
    failed_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (upload_id) REFERENCES upload_records(id)
  );

  CREATE TABLE IF NOT EXISTS principles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    applicable_modules TEXT NOT NULL DEFAULT '[]',
    applicable_scenarios TEXT NOT NULL DEFAULT '[]',
    positive_examples TEXT NOT NULL DEFAULT '[]',
    negative_examples TEXT NOT NULL DEFAULT '[]',
    priority INTEGER NOT NULL DEFAULT 50,
    status TEXT NOT NULL DEFAULT 'draft',
    version INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_data_rows_upload ON data_rows(upload_id);
  CREATE INDEX IF NOT EXISTS idx_data_rows_status ON data_rows(status);
  CREATE INDEX IF NOT EXISTS idx_analysis_jobs_upload ON analysis_jobs(upload_id);
  CREATE INDEX IF NOT EXISTS idx_principles_status ON principles(status);
`);

export function getUploadRecord(id: string) {
  return db.prepare('SELECT * FROM upload_records WHERE id = ?').get(id);
}

export function createUploadRecord(id: string, filename: string, originalFilename: string, rowCount: number, columns: string[], sourceType: string = 'excel') {
  return db.prepare(`
    INSERT INTO upload_records (id, filename, original_filename, row_count, columns, source_type)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, filename, originalFilename, rowCount, JSON.stringify(columns), sourceType);
}

export function getFieldMapping(uploadId: string) {
  return db.prepare('SELECT * FROM field_mappings WHERE upload_id = ? ORDER BY created_at DESC LIMIT 1').get(uploadId);
}

export function createFieldMapping(id: string, uploadId: string, mapping: object, isAiRecommended: boolean) {
  return db.prepare(`
    INSERT INTO field_mappings (id, upload_id, mapping, is_ai_recommended)
    VALUES (?, ?, ?, ?)
  `).run(id, uploadId, JSON.stringify(mapping), isAiRecommended ? 1 : 0);
}

export function getDataRows(uploadId: string) {
  return db.prepare('SELECT * FROM data_rows WHERE upload_id = ? ORDER BY row_index').all(uploadId);
}

export function getDataRow(id: string) {
  return db.prepare('SELECT * FROM data_rows WHERE id = ?').get(id);
}

export function getPendingDataRows(uploadId: string, limit: number = 10) {
  return db.prepare(`
    SELECT * FROM data_rows
    WHERE upload_id = ? AND status = 'pending'
    ORDER BY row_index
    LIMIT ?
  `).all(uploadId, limit);
}

export function createDataRow(id: string, uploadId: string, rowIndex: number, rawData: object, sourceType: string = 'excel', sourceText?: string) {
  return db.prepare(`
    INSERT INTO data_rows (id, upload_id, row_index, raw_data, source_type, source_text)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, uploadId, rowIndex, JSON.stringify(rawData), sourceType, sourceText || null);
}

export function updateDataRowStatus(id: string, status: string, errorMessage?: string) {
  return db.prepare(`
    UPDATE data_rows
    SET status = ?, error_message = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(status, errorMessage || null, id);
}

export function getAnalysisResult(rowId: string) {
  return db.prepare('SELECT * FROM analysis_results WHERE row_id = ? ORDER BY created_at DESC LIMIT 1').get(rowId);
}

export function createAnalysisResult(id: string, rowId: string, analysisData: object, principlesUsed?: string[], principlesSnapshot?: object, promptVersion?: string) {
  return db.prepare(`
    INSERT INTO analysis_results (id, row_id, analysis_data, principles_used, principles_snapshot, prompt_version)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, rowId, JSON.stringify(analysisData), principlesUsed ? JSON.stringify(principlesUsed) : null, principlesSnapshot ? JSON.stringify(principlesSnapshot) : null, promptVersion || null);
}

export function deleteAnalysisResult(rowId: string) {
  return db.prepare('DELETE FROM analysis_results WHERE row_id = ?').run(rowId);
}

export function createAnalysisJob(id: string, uploadId: string, totalCount: number) {
  return db.prepare(`
    INSERT INTO analysis_jobs (id, upload_id, total_count)
    VALUES (?, ?, ?)
  `).run(id, uploadId, totalCount);
}

export function getAnalysisJob(id: string) {
  return db.prepare('SELECT * FROM analysis_jobs WHERE id = ?').get(id);
}

export function getAnalysisJobByUpload(uploadId: string) {
  return db.prepare('SELECT * FROM analysis_jobs WHERE upload_id = ? ORDER BY created_at DESC LIMIT 1').get(uploadId);
}

export function updateAnalysisJobProgress(id: string, completedCount: number, failedCount: number) {
  return db.prepare(`
    UPDATE analysis_jobs
    SET completed_count = ?, failed_count = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(completedCount, failedCount, id);
}

export function updateAnalysisJobStatus(id: string, status: string) {
  return db.prepare(`
    UPDATE analysis_jobs
    SET status = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(status, id);
}

export function createExportRecord(id: string, uploadId: string, filename: string, rowCount: number) {
  return db.prepare(`
    INSERT INTO export_records (id, upload_id, filename, row_count)
    VALUES (?, ?, ?, ?)
  `).run(id, uploadId, filename, rowCount);
}

export function getExportRecords(uploadId: string) {
  return db.prepare('SELECT * FROM export_records WHERE upload_id = ? ORDER BY created_at DESC').all(uploadId);
}

export function deleteUploadData(uploadId: string) {
  const deleteResults = db.prepare('DELETE FROM analysis_results WHERE row_id IN (SELECT id FROM data_rows WHERE upload_id = ?)').run(uploadId);
  const deleteRows = db.prepare('DELETE FROM data_rows WHERE upload_id = ?').run(uploadId);
  const deleteMappings = db.prepare('DELETE FROM field_mappings WHERE upload_id = ?').run(uploadId);
  const deleteJobs = db.prepare('DELETE FROM analysis_jobs WHERE upload_id = ?').run(uploadId);
  const deleteExports = db.prepare('DELETE FROM export_records WHERE upload_id = ?').run(uploadId);
  const deleteUpload = db.prepare('DELETE FROM upload_records WHERE id = ?').run(uploadId);
  return { deleteResults, deleteRows, deleteMappings, deleteJobs, deleteExports, deleteUpload };
}

export function getPrinciples(status?: string) {
  if (status) {
    return db.prepare('SELECT * FROM principles WHERE status = ? ORDER BY priority DESC, created_at DESC').all(status);
  }
  return db.prepare('SELECT * FROM principles ORDER BY priority DESC, created_at DESC').all();
}

export function getPrinciple(id: string) {
  return db.prepare('SELECT * FROM principles WHERE id = ?').get(id);
}

export function getActivePrinciples() {
  return db.prepare('SELECT * FROM principles WHERE status = ? ORDER BY priority DESC').all('active');
}

export function createPrinciple(principle: {
  id: string;
  title: string;
  content: string;
  applicable_modules?: string[];
  applicable_scenarios?: string[];
  positive_examples?: string[];
  negative_examples?: string[];
  priority?: number;
  status?: string;
  level?: string;
  scope_projects?: string[];
  scope_business_domains?: string[];
  scope_endpoint_types?: string[];
  scope_user_roles?: string[];
  scope_review_dimensions?: string[];
  tags?: string[];
  conditions?: string;
  review_questions?: string[];
  type?: string;
  summary?: string;
  source_type?: string;
  source_refs?: string[];
  trigger_keywords?: string[];
  trigger_situations?: string[];
  checklist?: string[];
  anti_patterns?: string[];
}) {
  return db.prepare(`
    INSERT INTO principles (
      id, title, content,
      applicable_modules, applicable_scenarios,
      positive_examples, negative_examples,
      priority, status,
      level,
      scope_projects, scope_business_domains, scope_endpoint_types, scope_user_roles, scope_review_dimensions,
      tags, conditions, review_questions,
      type, summary, source_type, source_refs,
      trigger_keywords, trigger_situations, checklist, anti_patterns
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    principle.id,
    principle.title,
    principle.content,
    JSON.stringify(principle.applicable_modules || []),
    JSON.stringify(principle.applicable_scenarios || []),
    JSON.stringify(principle.positive_examples || []),
    JSON.stringify(principle.negative_examples || []),
    principle.priority || 50,
    principle.status || 'draft',
    principle.level || 'global',
    JSON.stringify(principle.scope_projects || []),
    JSON.stringify(principle.scope_business_domains || []),
    JSON.stringify(principle.scope_endpoint_types || []),
    JSON.stringify(principle.scope_user_roles || []),
    JSON.stringify(principle.scope_review_dimensions || []),
    JSON.stringify(principle.tags || []),
    principle.conditions || '',
    JSON.stringify(principle.review_questions || []),
    principle.type || 'product',
    principle.summary || '',
    principle.source_type || 'manual',
    JSON.stringify(principle.source_refs || []),
    JSON.stringify(principle.trigger_keywords || []),
    JSON.stringify(principle.trigger_situations || []),
    JSON.stringify(principle.checklist || []),
    JSON.stringify(principle.anti_patterns || [])
  );
}

export function updatePrinciple(id: string, updates: {
  title?: string;
  content?: string;
  applicable_modules?: string[];
  applicable_scenarios?: string[];
  positive_examples?: string[];
  negative_examples?: string[];
  priority?: number;
  status?: string;
  level?: string;
  scope_projects?: string[];
  scope_business_domains?: string[];
  scope_endpoint_types?: string[];
  scope_user_roles?: string[];
  scope_review_dimensions?: string[];
  tags?: string[];
  conditions?: string;
  review_questions?: string[];
  type?: string;
  summary?: string;
  source_type?: string;
  source_refs?: string[];
  is_candidate?: number;
  source_row_id?: string | null;
  source_analysis_id?: string | null;
  ai_generated_raw?: string | null;
  reviewer_notes?: string | null;
  reviewed_at?: string | null;
  trigger_keywords?: string[];
  trigger_situations?: string[];
  checklist?: string[];
  anti_patterns?: string[];
}) {
  const setClauses: string[] = [];
  const values: any[] = [];

  if (updates.title !== undefined) {
    setClauses.push('title = ?');
    values.push(updates.title);
  }
  if (updates.content !== undefined) {
    setClauses.push('content = ?');
    values.push(updates.content);
  }
  if (updates.applicable_modules !== undefined) {
    setClauses.push('applicable_modules = ?');
    values.push(JSON.stringify(updates.applicable_modules));
  }
  if (updates.applicable_scenarios !== undefined) {
    setClauses.push('applicable_scenarios = ?');
    values.push(JSON.stringify(updates.applicable_scenarios));
  }
  if (updates.positive_examples !== undefined) {
    setClauses.push('positive_examples = ?');
    values.push(JSON.stringify(updates.positive_examples));
  }
  if (updates.negative_examples !== undefined) {
    setClauses.push('negative_examples = ?');
    values.push(JSON.stringify(updates.negative_examples));
  }
  if (updates.priority !== undefined) {
    setClauses.push('priority = ?');
    values.push(updates.priority);
  }
  if (updates.status !== undefined) {
    setClauses.push('status = ?');
    values.push(updates.status);
  }
  if (updates.level !== undefined) {
    setClauses.push('level = ?');
    values.push(updates.level);
  }
  if (updates.scope_projects !== undefined) {
    setClauses.push('scope_projects = ?');
    values.push(JSON.stringify(updates.scope_projects));
  }
  if (updates.scope_business_domains !== undefined) {
    setClauses.push('scope_business_domains = ?');
    values.push(JSON.stringify(updates.scope_business_domains));
  }
  if (updates.scope_endpoint_types !== undefined) {
    setClauses.push('scope_endpoint_types = ?');
    values.push(JSON.stringify(updates.scope_endpoint_types));
  }
  if (updates.scope_user_roles !== undefined) {
    setClauses.push('scope_user_roles = ?');
    values.push(JSON.stringify(updates.scope_user_roles));
  }
  if (updates.scope_review_dimensions !== undefined) {
    setClauses.push('scope_review_dimensions = ?');
    values.push(JSON.stringify(updates.scope_review_dimensions));
  }
  if (updates.tags !== undefined) {
    setClauses.push('tags = ?');
    values.push(JSON.stringify(updates.tags));
  }
  if (updates.conditions !== undefined) {
    setClauses.push('conditions = ?');
    values.push(updates.conditions);
  }
  if (updates.review_questions !== undefined) {
    setClauses.push('review_questions = ?');
    values.push(JSON.stringify(updates.review_questions));
  }
  if (updates.type !== undefined) {
    setClauses.push('type = ?');
    values.push(updates.type);
  }
  if (updates.summary !== undefined) {
    setClauses.push('summary = ?');
    values.push(updates.summary);
  }
  if (updates.source_type !== undefined) {
    setClauses.push('source_type = ?');
    values.push(updates.source_type);
  }
  if (updates.source_refs !== undefined) {
    setClauses.push('source_refs = ?');
    values.push(JSON.stringify(updates.source_refs));
  }
  if (updates.is_candidate !== undefined) {
    setClauses.push('is_candidate = ?');
    values.push(updates.is_candidate);
  }
  if (updates.source_row_id !== undefined) {
    setClauses.push('source_row_id = ?');
    values.push(updates.source_row_id);
  }
  if (updates.source_analysis_id !== undefined) {
    setClauses.push('source_analysis_id = ?');
    values.push(updates.source_analysis_id);
  }
  if (updates.ai_generated_raw !== undefined) {
    setClauses.push('ai_generated_raw = ?');
    values.push(updates.ai_generated_raw);
  }
  if (updates.reviewer_notes !== undefined) {
    setClauses.push('reviewer_notes = ?');
    values.push(updates.reviewer_notes);
  }
  if (updates.reviewed_at !== undefined) {
    setClauses.push('reviewed_at = ?');
    values.push(updates.reviewed_at);
  }
  if (updates.trigger_keywords !== undefined) {
    setClauses.push('trigger_keywords = ?');
    values.push(JSON.stringify(updates.trigger_keywords));
  }
  if (updates.trigger_situations !== undefined) {
    setClauses.push('trigger_situations = ?');
    values.push(JSON.stringify(updates.trigger_situations));
  }
  if (updates.checklist !== undefined) {
    setClauses.push('checklist = ?');
    values.push(JSON.stringify(updates.checklist));
  }
  if (updates.anti_patterns !== undefined) {
    setClauses.push('anti_patterns = ?');
    values.push(JSON.stringify(updates.anti_patterns));
  }

  if (setClauses.length === 0) return;

  setClauses.push("updated_at = datetime('now')");
  setClauses.push('version = version + 1');
  values.push(id);

  return db.prepare(`UPDATE principles SET ${setClauses.join(', ')} WHERE id = ?`).run(...values);
}

export function batchUpdatePrinciples(ids: string[], updates: {
  level?: string;
  scope_projects?: string[];
  scope_business_domains?: string[];
  scope_endpoint_types?: string[];
  scope_user_roles?: string[];
  scope_review_dimensions?: string[];
}) {
  if (ids.length === 0) return { updated: 0 };
  if (Object.keys(updates).length === 0) return { updated: 0 };

  const setClauses: string[] = [];
  const values: any[] = [];

  if (updates.level !== undefined) {
    setClauses.push('level = ?');
    values.push(updates.level);
  }
  if (updates.scope_projects !== undefined) {
    setClauses.push('scope_projects = ?');
    values.push(JSON.stringify(updates.scope_projects));
  }
  if (updates.scope_business_domains !== undefined) {
    setClauses.push('scope_business_domains = ?');
    values.push(JSON.stringify(updates.scope_business_domains));
  }
  if (updates.scope_endpoint_types !== undefined) {
    setClauses.push('scope_endpoint_types = ?');
    values.push(JSON.stringify(updates.scope_endpoint_types));
  }
  if (updates.scope_user_roles !== undefined) {
    setClauses.push('scope_user_roles = ?');
    values.push(JSON.stringify(updates.scope_user_roles));
  }
  if (updates.scope_review_dimensions !== undefined) {
    setClauses.push('scope_review_dimensions = ?');
    values.push(JSON.stringify(updates.scope_review_dimensions));
  }

  if (setClauses.length === 0) return { updated: 0 };

  setClauses.push("updated_at = datetime('now')");
  setClauses.push('version = version + 1');

  const placeholders = ids.map(() => '?').join(', ');
  values.push(...ids);

  const result = db.prepare(`UPDATE principles SET ${setClauses.join(', ')} WHERE id IN (${placeholders})`).run(...values);
  return { updated: result.changes };
}

export function deletePrinciple(id: string) {
  return db.prepare('DELETE FROM principles WHERE id = ?').run(id);
}

// ── 候选原则管理 ──

export function getCandidates() {
  return db.prepare(`
    SELECT * FROM principles
    WHERE is_candidate = 1
    ORDER BY created_at DESC
  `).all();
}

export function approveCandidate(id: string, notes?: string) {
  return db.prepare(`
    UPDATE principles
    SET is_candidate = 0,
        status = 'active',
        reviewer_notes = ?,
        reviewed_at = datetime('now'),
        updated_at = datetime('now'),
        version = version + 1
    WHERE id = ? AND is_candidate = 1
  `).run(notes || null, id);
}

export function rejectCandidate(id: string, reason: string) {
  return db.prepare(`
    UPDATE principles
    SET is_candidate = 0,
        status = 'inactive',
        reviewer_notes = ?,
        reviewed_at = datetime('now'),
        updated_at = datetime('now'),
        version = version + 1
    WHERE id = ? AND is_candidate = 1
  `).run(reason, id);
}

export function getPrinciplesByModules(modules: string[]) {
  if (modules.length === 0) return [];
  const placeholders = modules.map(() => '?').join(', ');
  return db.prepare(`
    SELECT * FROM principles
    WHERE status = 'active' AND (
      applicable_modules = '[]' OR
      json_each(applicable_modules) VALUE IN (${placeholders})
    )
    ORDER BY priority DESC
  `).all(...modules);
}

// ── 原则使用记录 ──

export function createPrincipleUsage(usage: {
  id: string;
  principle_id: string;
  principle_version: number;
  analysis_id?: string;
  project_name?: string;
  model_name?: string;
  trigger_type?: string;
  context_preview?: string;
}) {
  return db.prepare(`
    INSERT INTO principle_usage (id, principle_id, principle_version, analysis_id, project_name, model_name, trigger_type, context_preview)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    usage.id, usage.principle_id, usage.principle_version,
    usage.analysis_id || null, usage.project_name || null,
    usage.model_name || null, usage.trigger_type || 'all',
    usage.context_preview || null
  );
}

export function getPrincipleUsage(principleId: string) {
  return db.prepare(`
    SELECT COUNT(*) as total, MAX(created_at) as last_hit
    FROM principle_usage WHERE principle_id = ?
  `).get(principleId);
}

// ── Eval 管理 ──

export function getEvalCases() {
  return db.prepare('SELECT * FROM eval_cases ORDER BY created_at DESC').all();
}

export function getEvalCase(id: string) {
  return db.prepare('SELECT * FROM eval_cases WHERE id = ?').get(id);
}

export function createEvalCase(evalCase: {
  id: string; title: string; input_text: string;
  context?: string; expected_findings?: string;
  related_principle_ids?: string; tags?: string;
}) {
  return db.prepare(`
    INSERT INTO eval_cases (id, title, input_text, context, expected_findings, related_principle_ids, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(evalCase.id, evalCase.title, evalCase.input_text,
    evalCase.context || '{}', evalCase.expected_findings || '[]',
    evalCase.related_principle_ids || '[]', evalCase.tags || '[]');
}

export function deleteEvalCase(id: string) {
  db.prepare('DELETE FROM eval_runs WHERE eval_case_id = ?').run(id);
  return db.prepare('DELETE FROM eval_cases WHERE id = ?').run(id);
}

export function getEvalRuns(evalCaseId: string) {
  return db.prepare('SELECT * FROM eval_runs WHERE eval_case_id = ? ORDER BY created_at DESC').all(evalCaseId);
}

export function createEvalRun(run: {
  id: string; eval_case_id: string;
  run_type?: string; status?: string;
  ai_output?: string; compliance?: string;
  evaluator_notes?: string; passed?: number;
}) {
  return db.prepare(`
    INSERT INTO eval_runs (id, eval_case_id, run_type, status, ai_output, compliance, evaluator_notes, passed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(run.id, run.eval_case_id, run.run_type || 'manual', run.status || 'pending',
    run.ai_output || null, run.compliance || null, run.evaluator_notes || null, run.passed ?? null);
}
