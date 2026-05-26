#!/usr/bin/env node
/**
 * Phase 4 Migration:
 *   1. principles 表新增 deprecated_reason, related_principle_ids, conflict_principle_ids
 *   2. 新建 eval_cases 表
 *   3. 新建 eval_runs 表
 *
 * 用法:
 *   node server/scripts/migrate-principles-phase4.cjs
 */
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../data/requirement-analyzer.db');
const db = new Database(dbPath);

// ── 1. principles 表新增列 ──
const pCols = db.pragma('table_info(principles)');
const pNames = pCols.map(c => c.name);

const newCols = [
  ['deprecated_reason', 'TEXT DEFAULT ""'],
  ['related_principle_ids', "TEXT NOT NULL DEFAULT '[]'"],
  ['conflict_principle_ids', "TEXT NOT NULL DEFAULT '[]'"],
];
let added = 0;
for (const [name, def] of newCols) {
  if (!pNames.includes(name)) { db.exec(`ALTER TABLE principles ADD COLUMN ${name} ${def}`); added++; console.log(`  + principles.${name}`); }
}
console.log(`[Migration] principles: 新增 ${added} 列`);

// ── 2. eval_cases 表 ──
db.exec(`
  CREATE TABLE IF NOT EXISTS eval_cases (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    input_text TEXT NOT NULL,
    context TEXT DEFAULT '{}',
    expected_findings TEXT NOT NULL DEFAULT '[]',
    related_principle_ids TEXT NOT NULL DEFAULT '[]',
    created_by TEXT DEFAULT 'system',
    status TEXT NOT NULL DEFAULT 'active',
    tags TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);
console.log('[Migration] eval_cases 表已创建');

// ── 3. eval_runs 表 ──
db.exec(`
  CREATE TABLE IF NOT EXISTS eval_runs (
    id TEXT PRIMARY KEY,
    eval_case_id TEXT NOT NULL,
    run_type TEXT NOT NULL DEFAULT 'manual',
    status TEXT NOT NULL DEFAULT 'pending',
    ai_output TEXT,
    compliance TEXT,
    evaluator_notes TEXT,
    passed INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
  )
`);
console.log('[Migration] eval_runs 表已创建');

// ── 4. 验证 ──
const pCount = db.prepare('SELECT COUNT(*) as c FROM principles').get();
const eCount = db.prepare('SELECT COUNT(*) as c FROM eval_cases').get();
const rCount = db.prepare('SELECT COUNT(*) as c FROM eval_runs').get();
console.log(`[Migration] principles: ${pCount.c} 条, eval_cases: ${eCount.c} 条, eval_runs: ${rCount.c} 条`);
console.log('[Migration] ✅ 完成');
