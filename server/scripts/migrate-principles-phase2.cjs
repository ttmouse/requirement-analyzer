#!/usr/bin/env node
/**
 * Phase 2 Migration:
 *   1. principles 表新增 10 个字段（候选原则 + 来源追溯）
 *   2. analysis_results 表补 3 个缺失字段
 *
 * 用法:
 *   node server/scripts/migrate-principles-phase2.cjs
 */

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../data/requirement-analyzer.db');
const db = new Database(dbPath);

// ── 1. principles 表 ──
const pCols = db.pragma('table_info(principles)');
const pNames = pCols.map((c) => c.name);

const pNewColumns = [
  ['type', "TEXT NOT NULL DEFAULT 'product'"],
  ['summary', 'TEXT DEFAULT ""'],
  ['source_type', "TEXT NOT NULL DEFAULT 'manual'"],
  ['source_refs', "TEXT NOT NULL DEFAULT '[]'"],
  ['is_candidate', 'INTEGER NOT NULL DEFAULT 0'],
  ['source_row_id', 'TEXT'],
  ['source_analysis_id', 'TEXT'],
  ['ai_generated_raw', 'TEXT'],
  ['reviewer_notes', 'TEXT'],
  ['reviewed_at', 'TEXT'],
];

let added = 0;
for (const [name, def] of pNewColumns) {
  if (!pNames.includes(name)) {
    db.exec(`ALTER TABLE principles ADD COLUMN ${name} ${def}`);
    added++;
    console.log(`  + principles.${name}`);
  }
}
console.log(`[Migration] principles: 新增 ${added} 列`);

// ── 2. analysis_results 表 ──
const aCols = db.pragma('table_info(analysis_results)');
const aNames = aCols.map((c) => c.name);

const aNewColumns = [
  ['principles_used', 'TEXT'],
  ['principles_snapshot', 'TEXT'],
  ['prompt_version', 'TEXT'],
];

let aAdded = 0;
for (const [name, def] of aNewColumns) {
  if (!aNames.includes(name)) {
    db.exec(`ALTER TABLE analysis_results ADD COLUMN ${name} ${def}`);
    aAdded++;
    console.log(`  + analysis_results.${name}`);
  }
}
console.log(`[Migration] analysis_results: 新增 ${aAdded} 列`);

// ── 3. 验证 ──
const pCount = db.prepare('SELECT COUNT(*) as c FROM principles').get();
console.log(`[Migration] principles: ${pCount.c} 条`);

const aCount = db.prepare('SELECT COUNT(*) as c FROM analysis_results').get();
console.log(`[Migration] analysis_results: ${aCount.c} 条`);

console.log('[Migration] ✅ 完成');
