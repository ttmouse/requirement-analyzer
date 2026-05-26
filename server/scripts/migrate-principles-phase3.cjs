#!/usr/bin/env node
/**
 * Phase 3 Migration:
 *   1. principles 表新增 trigger_keywords, trigger_situations, checklist, anti_patterns
 *   2. 新建 principle_usage 表
 *
 * 用法:
 *   node server/scripts/migrate-principles-phase3.cjs
 */
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../data/requirement-analyzer.db');
const db = new Database(dbPath);

// ── 1. principles 表新增列 ──
const pCols = db.pragma('table_info(principles)');
const pNames = pCols.map(c => c.name);

const newCols = [
  ['trigger_keywords', "TEXT NOT NULL DEFAULT '[]'"],
  ['trigger_situations', "TEXT NOT NULL DEFAULT '[]'"],
  ['checklist', "TEXT NOT NULL DEFAULT '[]'"],
  ['anti_patterns', "TEXT NOT NULL DEFAULT '[]'"],
];

let added = 0;
for (const [name, def] of newCols) {
  if (!pNames.includes(name)) {
    db.exec(`ALTER TABLE principles ADD COLUMN ${name} ${def}`);
    added++;
    console.log(`  + principles.${name}`);
  }
}
console.log(`[Migration] principles: 新增 ${added} 列`);

// ── 2. principle_usage 表 ──
db.exec(`
  CREATE TABLE IF NOT EXISTS principle_usage (
    id TEXT PRIMARY KEY,
    principle_id TEXT NOT NULL,
    principle_version INTEGER NOT NULL,
    analysis_id TEXT,
    project_name TEXT,
    model_name TEXT,
    trigger_type TEXT DEFAULT 'all',
    context_preview TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);
console.log('[Migration] principle_usage 表已创建');

// ── 3. 验证 ──
const usageCols = db.pragma('table_info(principle_usage)');
console.log(`[Migration] principle_usage 列数: ${usageCols.length}`);
const pCount = db.prepare('SELECT COUNT(*) as c FROM principles').get();
console.log(`[Migration] principles: ${pCount.c} 条`);
console.log('[Migration] ✅ 完成');
