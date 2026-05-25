#!/usr/bin/env npx tsx
/**
 * Phase 1 Migration: 为 principles 表新增 9 个字段
 *
 * 用法:
 *   npx tsx server/scripts/migrate-principles-phase1.ts
 *
 * 这 9 个字段是前端已有但数据库没有的：
 *   level, scope_projects, scope_business_domains, scope_endpoint_types,
 *   scope_user_roles, scope_review_dimensions, tags, conditions, review_questions
 *
 * 全部有 DEFAULT 值，旧数据不受影响。
 */

import Database from 'better-sqlite3';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = resolve(__dirname, '../data/requirement-analyzer.db');
const db = new Database(dbPath);

// ── 1. 检查是否已迁移（幂等） ──
const columns = db.pragma('table_info(principles)');
const hasLevel = columns.some((col: any) => col.name === 'level');

if (hasLevel) {
  console.log('[Migration] 已迁移过，跳过。');
  process.exit(0);
}

// ── 2. 记录开始前状态 ──
const beforeCount = db.prepare('SELECT COUNT(*) as c FROM principles').get() as any;
console.log(`[Migration] 迁移前: ${beforeCount.c} 条原则`);

// ── 3. 执行 ALTER TABLE × 9 ──
db.exec(`
  ALTER TABLE principles ADD COLUMN level TEXT NOT NULL DEFAULT 'global';
  ALTER TABLE principles ADD COLUMN scope_projects TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE principles ADD COLUMN scope_business_domains TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE principles ADD COLUMN scope_endpoint_types TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE principles ADD COLUMN scope_user_roles TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE principles ADD COLUMN scope_review_dimensions TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE principles ADD COLUMN tags TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE principles ADD COLUMN conditions TEXT DEFAULT '';
  ALTER TABLE principles ADD COLUMN review_questions TEXT NOT NULL DEFAULT '[]';
`);

// ── 4. 验证 ──
const afterColumns = db.pragma('table_info(principles)') as any[];
const afterCount = db.prepare('SELECT COUNT(*) as c FROM principles').get() as any;

console.log(`[Migration] 迁移后: ${afterCount.c} 条原则`);
console.log(`[Migration] 总列数: ${afterColumns.length}`);

// 验证新列是否存在
const newColumns = ['level', 'scope_projects', 'scope_business_domains', 'scope_endpoint_types',
  'scope_user_roles', 'scope_review_dimensions', 'tags', 'conditions', 'review_questions'];

const missing = newColumns.filter(name => !afterColumns.some((c: any) => c.name === name));
if (missing.length > 0) {
  console.error(`[Migration] ❌ 缺少列: ${missing.join(', ')}`);
  process.exit(1);
}

// 验证旧数据 DEFAULT 值
const sample = db.prepare('SELECT level, tags, conditions FROM principles LIMIT 1').get() as any;
console.log(`[Migration] 抽样验证: level=${sample.level}, tags=${sample.tags}, conditions="${sample.conditions}"`);

if (sample.level !== 'global' || sample.tags !== '[]') {
  console.error('[Migration] ❌ DEFAULT 值不正确');
  process.exit(1);
}

console.log('[Migration] ✅ 迁移完成');
