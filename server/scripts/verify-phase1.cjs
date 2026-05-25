/**
 * Phase 1 完整验收脚本
 * 运行: node server/scripts/verify-phase1.js
 */
const Database = require('better-sqlite3');
const http = require('http');

const BASE = 'http://localhost:45218';
const DB_PATH = '/Users/douba/Projects/requirement-analyzer/server/data/requirement-analyzer.db';
const PRINCIPLES_JSON_PATH = '/Users/douba/Projects/requirement-analyzer/principles.json';

let allPassed = true;
let testCount = 0;

function assert(name, condition, detail) {
  testCount++;
  if (condition) {
    console.log(`  ✅ ${name}`);
  } else {
    console.log(`  ❌ ${name}: ${detail || ''}`);
    allPassed = false;
  }
}

function httpGet(path) {
  return new Promise((resolve, reject) => {
    http.get(BASE + path, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve(JSON.parse(body)));
    }).on('error', reject);
  });
}

function httpDelete(path) {
  return new Promise((resolve, reject) => {
    const req = http.request(BASE + path, { method: 'DELETE' }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.end();
  });
}

function httpPost(path, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const req = http.request(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => resolve(JSON.parse(b)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function httpPut(path, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const req = http.request(BASE + path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => resolve(JSON.parse(b)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  console.log('===== Phase 1 完整验收 =====\n');

  // ── AC1: 数据库迁移 ──
  console.log('AC1: 数据库迁移');
  try {
    const db = new Database(DB_PATH);
    const cols = db.pragma('table_info(principles)');
    const cnt = db.prepare('SELECT COUNT(*) as c FROM principles').get();
    const hasLevel = cols.some(c => c.name === 'level');
    const hasTags = cols.some(c => c.name === 'tags');
    const correct = db.prepare("SELECT COUNT(*) as c FROM principles WHERE level='global' AND tags='[]' AND conditions=''").get();
    db.close();
    assert('列数 = 21', cols.length === 21, `实际 ${cols.length}`);
    assert('原则数 = 13', cnt.c === 13, `实际 ${cnt.c}`);
    assert('level 列存在', hasLevel);
    assert('tags 列存在', hasTags);
    assert('旧数据默认值正确: 13/13', correct.c === 13, `${correct.c}/13`);
  } catch (e) {
    assert('数据库访问', false, e.message);
  }

  // ── AC2: 新建原则带新字段 ──
  console.log('\nAC2: 新建原则带新字段');
  try {
    const createResult = await httpPost('/api/principles', {
      title: '验收测试: 新字段',
      content: '验收内容',
      level: 'project',
      tags: ['验收标签'],
      conditions: '验收条件',
      review_questions: ['通过了吗？'],
      scope_projects: ['测试项目'],
      scope_business_domains: ['测试域'],
      scope_endpoint_types: ['测试端'],
      scope_user_roles: ['测试角色'],
      scope_review_dimensions: ['测试维度'],
    });
    assert('创建成功', createResult.success, JSON.stringify(createResult));

    // 读取验证
    const id = createResult.data.id;
    const readResult = await httpGet(`/api/principles/${id}`);
    const p = readResult.data;
    assert('level = project', p.level === 'project', p.level);
    assert('tags 包含验收标签', JSON.parse(p.tags).includes('验收标签'), p.tags);
    assert('conditions = 验收条件', p.conditions === '验收条件', p.conditions);
    assert('review_questions 包含通过了吗', JSON.parse(p.review_questions).includes('通过了吗？'), p.review_questions);
    assert('scope_projects 包含测试项目', JSON.parse(p.scope_projects).includes('测试项目'), p.scope_projects);
    assert('scope_business_domains 包含测试域', JSON.parse(p.scope_business_domains).includes('测试域'), p.scope_business_domains);
    assert('scope_endpoint_types 包含测试端', JSON.parse(p.scope_endpoint_types).includes('测试端'), p.scope_endpoint_types);
    assert('scope_user_roles 包含测试角色', JSON.parse(p.scope_user_roles).includes('测试角色'), p.scope_user_roles);
    assert('scope_review_dimensions 包含测试维度', JSON.parse(p.scope_review_dimensions).includes('测试维度'), p.scope_review_dimensions);

    // 清理
    await httpDelete(`/api/principles/${id}`);
  } catch (e) {
    assert('AC2 执行', false, e.message);
  }

  // ── AC3: 编辑原则 ──
  console.log('\nAC3: 编辑原则（不改新字段）');
  try {
    // 用旧原则 p1
    const old = await httpGet('/api/principles/p1');
    assert('旧原则 p1 存在', old.success, JSON.stringify(old));

    // PUT 只改 title
    const updateResult = await httpPut('/api/principles/p1', {
      title: '141平台对接需求优先评审(验收)'
    });
    assert('PUT 成功', updateResult.success);

    // 验证新字段不变
    const after = await httpGet('/api/principles/p1');
    const p = after.data;
    assert('level 仍为 global', p.level === 'global', p.level);
    assert('tags 仍为 []', p.tags === '[]', p.tags);
    assert('conditions 仍为空字符串', p.conditions === '', JSON.stringify(p.conditions));
    assert('scope_projects 仍为 []', p.scope_projects === '[]', p.scope_projects);

    // 恢复
    await httpPut('/api/principles/p1', { title: '141平台对接需求优先评审' });
  } catch (e) {
    assert('AC3 执行', false, e.message);
  }

  // ── AC4: 旧数据兼容 ──
  console.log('\nAC4: 旧数据兼容');
  // 与 AC3 共用验证结果，无需额外测试

  // ── AC5: 旧 API 请求兼容 ──
  console.log('\nAC5: 旧 API 请求兼容');
  try {
    // 用旧原则，发不带新字段的 PUT
    const r = await httpPut('/api/principles/p1', {
      title: '141平台对接需求优先评审'
    });
    assert('不带新字段的 PUT 不报错', r.success, JSON.stringify(r));
  } catch (e) {
    assert('AC5 执行', false, e.message);
  }

  // ── AC6: principles.json 导出 ──
  console.log('\nAC6: principles.json 导出');
  try {
    const fs = require('fs');
    const d = fs.readFileSync(PRINCIPLES_JSON_PATH, 'utf-8');
    const j = JSON.parse(d);
    const s = j.principles[0];
    assert('principles.json 存在', !!j.principles, '文件为空');
    assert('包含 level 字段', 'level' in s, `实际键: ${Object.keys(s).slice(0,15)}`);
    assert('包含 tags 字段', 'tags' in s);
    assert('包含 conditions 字段', 'conditions' in s);
    assert('包含 scope_projects 字段', 'scope_projects' in s);
    assert('包含 scope_business_domains', 'scope_business_domains' in s);
    assert('包含 scope_endpoint_types', 'scope_endpoint_types' in s);
    assert('包含 scope_user_roles', 'scope_user_roles' in s);
    assert('包含 scope_review_dimensions', 'scope_review_dimensions' in s);
    assert('包含 review_questions', 'review_questions' in s);
  } catch (e) {
    assert('AC6 执行', false, e.message);
  }

  // ── 编译检查 ──
  console.log('\n编译检查（验证前后端 tsc）');
  const { execSync } = require('child_process');
  try {
    const serverOut = execSync(
      'node /Users/douba/Projects/requirement-analyzer/server/node_modules/.bin/tsc --noEmit --project /Users/douba/Projects/requirement-analyzer/server/tsconfig.json',
      { encoding: 'utf-8', timeout: 15000 }
    );
    // 检查 stderr 中是否有错误
    const serverOk = !serverOut.toLowerCase().includes('error') || serverOut.trim() === '';
    assert('后端 tsc 编译通过', serverOk, serverOut.slice(0,200));
  } catch (e) {
    assert('后端 tsc 编译', false, e.stderr ? e.stderr.slice(0,200) : e.message);
  }
  try {
    const frontOut = execSync(
      'node /Users/douba/Projects/requirement-analyzer/node_modules/.bin/tsc --noEmit',
      { encoding: 'utf-8', timeout: 30000 }
    );
    const frontOk = !frontOut.toLowerCase().includes('error') || frontOut.trim() === '';
    assert('前端 tsc 编译通过', frontOk, frontOut.slice(0,200));
  } catch (e) {
    assert('前端 tsc 编译', false, e.stderr ? e.stderr.slice(0,200) : e.message);
  }

  // ── 总结果 ──
  console.log(`\n===== 验收结果 =====`);
  console.log(`总计: ${testCount} 项`);
  if (allPassed) {
    console.log('全部通过 ✅ Phase 1 可以交付');
  } else {
    console.log('有失败项 ❌ 请检查以上红色标记');
  }
}

main().catch(e => {
  console.error('验收脚本异常:', e.message);
  process.exit(1);
});
