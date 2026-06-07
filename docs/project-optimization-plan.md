# Requirement Analyzer 项目优化执行文档

目标读者：本地 AI agent / 后续开发者。

文档目的：把当前项目从“诉求分析工具”收口为“规则驱动的诉求判断系统”，并明确优化顺序、验收标准和禁止误改点。

---

## 1. 项目真实定位

当前项目不应该继续被理解为普通的 AI 需求分析器。

更准确的定位是：

**规则驱动的诉求分析与产品判断系统。**

它要跑通的核心链路是：

```txt
原始诉求输入
  ↓
识别诉求类型、业务模块、用户角色、场景
  ↓
从原则库中匹配少量高相关规则
  ↓
将规则注入 AI 分析
  ↓
输出结构化判断
  ↓
记录本次用了哪些规则、为什么命中、是否影响判断
  ↓
失败样本沉淀为候选原则
  ↓
人工审核后激活原则
  ↓
后续同类诉求自动调用
```

这条链路跑通后，项目才真正具备复利价值。

---

## 2. 当前已有基础

当前代码已经具备三个基础能力：

1. 前端已有诉求分析页、原则管理页、Eval 页，以及多个治理类入口。
2. 后端已有 analyze、batch、upload、export、extract、health、principles、eval 等路由。
3. 分析接口已经开始读取 active 原则，并通过简单规则选择后注入 AIService。

这说明项目已经不只是 Excel 批量分析工具，而是开始进入“原则库驱动分析”的方向。

---

## 3. 当前最大问题

### 3.1 README 与代码不一致

README 描述仍偏向早期的 Excel + Ollama 流程，但代码中已经出现原则库、Eval、动态提示词、MiniMax/Anthropic-compatible 等配置。

这会误导本地 AI agent，也会误导后续维护者。

**处理原则：README 必须以当前真实代码为准。**

### 3.2 数据库 schema 与写入代码不一致

当前 `principles` 表初始化字段较少，但 `createPrinciple` / `updatePrinciple` 已经读写大量字段，例如 scope、tags、trigger_keywords、checklist、anti_patterns、candidate 相关字段等。

如果没有 migration，新数据库启动后创建原则可能报 missing column。

**处理原则：先修 schema，再做功能。**

### 3.3 可能存在缺失文件或路径不一致

`AIService` 中引用了 promptGenerator 和 analysisLogger，需要确认源码文件是否真实存在、路径是否正确、build 是否通过。

**处理原则：先跑 build，不要靠猜。**

### 3.4 规则匹配仍然粗糙

当前规则匹配主要依赖 active、priority、trigger_keywords，然后取前 10 条。

问题是：

- 没有先识别任务类型；
- 没有用业务域、端类型、角色、评审维度做范围过滤；
- 没有输出命中原因；
- 没有控制一次只注入 3-8 条高相关规则；
- 没有记录规则使用效果；
- 高优先级但无关的规则可能被误注入。

### 3.5 自我迭代闭环还没有闭合

现在已有候选原则和审核接口雏形，但还没形成完整闭环：

```txt
分析失败 / 用户反馈不满意
  ↓
失败样本
  ↓
候选原则
  ↓
人工审核
  ↓
active 原则
  ↓
下次自动命中
  ↓
记录使用效果
```

---

## 4. 优化总原则

1. 不要继续盲目加功能。
2. 不要先重构 UI。
3. 不要把原则库做成普通 CRUD 后就结束。
4. 一次分析只注入 3-8 条高相关原则。
5. 原则必须可触发、可执行、可检查。
6. AI 可以生成候选原则，但不能自动激活原则。
7. 所有规则使用都要可追溯。
8. 先跑通最小主链，再扩展治理能力。

---

## 5. 分阶段优化任务

## P0：项目可运行性与一致性修复

### P0-1：执行完整启动检查

本地 AI agent 先执行诊断，不要直接改代码：

```bash
npm install
cd server && npm install
cd ..
npm run build
cd server && npm run build
```

然后分别启动前后端，验证：

1. 前端能打开；
2. `/principles` 能进入；
3. 可以新建原则；
4. 可以激活原则；
5. `/analyze` 能输入诉求；
6. 分析请求能带入 active 原则；
7. 后端无 missing module；
8. 数据库无 missing column；
9. TypeScript build 通过。

验收标准：

```txt
前端 build 通过
后端 build 通过
后端启动无 missing module
新数据库启动无 schema 报错
可以创建 active 原则
可以完成一次单条诉求分析
```

### P0-2：更新 README

README 需要补齐：

1. 当前项目定位；
2. 当前真实启动方式；
3. 当前默认端口；
4. 当前 AI provider 配置方式；
5. 当前核心页面；
6. 当前核心流程；
7. 已完成能力；
8. 未完成能力。

验收标准：

```txt
README 中的端口、模型、provider、启动命令与代码一致
README 明确原则库是核心能力之一
README 明确哪些能力尚未完成
```

---

## P1：数据库 schema 与 migration 收口

### P1-1：补齐 principles 表字段

确保 `principles` 表覆盖当前代码真实使用的字段，至少包括：

```txt
基础字段：id、title、content、priority、status、version、created_at、updated_at
范围字段：level、scope_projects、scope_business_domains、scope_endpoint_types、scope_user_roles、scope_review_dimensions
规则字段：tags、conditions、review_questions、trigger_keywords、trigger_situations、checklist、anti_patterns
案例字段：positive_examples、negative_examples
来源字段：type、summary、source_type、source_refs
候选字段：is_candidate、source_row_id、source_analysis_id、ai_generated_raw、reviewer_notes、reviewed_at
```

### P1-2：增加幂等 migration

不要只改 CREATE TABLE。

老用户本地可能已有旧数据库，所以需要增加幂等迁移：

```txt
检查表是否存在
检查字段是否存在
缺字段则追加字段
重复执行不报错
```

建议新增：

```txt
server/src/services/migrations.ts
```

### P1-3：补齐原则使用记录表

需要创建 `principle_usage` 表，用于记录每次分析命中的原则。

至少记录：

```txt
principle_id
principle_version
analysis_id
model_name
trigger_type
trigger_reason
match_score
context_preview
created_at
```

### P1-4：补齐 Eval 表

确认并补齐：

```txt
eval_cases
eval_runs
```

Eval 不只是页面展示，而是用于验证原则匹配和分析质量有没有退化。

验收标准：

```txt
删除本地数据库后重新启动，系统能创建完整表结构
保留旧数据库启动，系统能自动补齐缺失字段
创建原则、更新原则、候选原则审核、原则使用记录、Eval case 创建都不报 schema 错误
```

---

## P2：规则路由器升级

### P2-1：替换 selectPrinciplesSimple

当前 `selectPrinciplesSimple` 是临时方案。

建议新增独立服务：

```txt
server/src/services/principleRouter.ts
```

核心职责：

```txt
输入：原始诉求、上下文、全部 active 原则
输出：被选中的原则、匹配分数、命中原因、调试信息
```

### P2-2：匹配逻辑

建议顺序：

```txt
1. 只取 active 原则
2. 根据 scope 做基础过滤
3. 根据 trigger_keywords 加分
4. 根据 trigger_situations 加分
5. 根据 context 中的业务模块、角色、状态、来源加分
6. 根据 priority 加权
7. 排除明显不相关原则
8. 最终选择 3-8 条
```

### P2-3：输出命中原因

每条被选中的原则必须输出 reasons。

示例：

```json
{
  "principle_id": "xxx",
  "title": "先判断目标，再讨论方案",
  "score": 82,
  "reasons": [
    "命中关键词：按钮",
    "命中关键词：导出",
    "命中评审维度：目标判断",
    "priority 加权：80"
  ]
}
```

验收标准：

```txt
同一条诉求能看到命中的原则列表
每条命中原则都有 reasons
默认不会注入超过 8 条原则
无关原则不会仅因为 priority 高就被注入
```

---

## P3：原则使用记录与分析结果闭环

### P3-1：分析结果保存原则快照

每次分析后需要保存：

```txt
principles_used
principles_snapshot
prompt_version
```

必须保存 snapshot，不能只保存 principle_id。

原因：原则未来会更新，如果只保存 id，无法复盘当时 AI 看到的规则版本。

### P3-2：记录 principle_usage

每次分析完成后写入原则使用记录。

记录内容至少包括：

```txt
原则 ID
原则版本
分析 ID
模型名称
触发方式
命中原因
匹配分数
上下文摘要
```

### P3-3：强化 principles_compliance

分析输出中的 principles_compliance 不能只写“已参考”。

每条被注入原则都要说明：

```txt
是否适用
如何影响判断
如果未适用，为什么未适用
```

验收标准：

```txt
每条分析结果都能追溯用了哪些原则
每条原则都能看到使用次数和最近命中时间
分析结果能说明原则如何影响判断
```

---

## P4：候选原则与失败样本闭环

### P4-1：候选原则不能自动激活

默认流程：

```txt
AI 提炼候选原则
  ↓
status = pending_review
is_candidate = 1
  ↓
人工审核
  ↓
approve -> active
reject -> inactive
```

### P4-2：候选原则必须可追溯

候选原则必须记录：

```txt
source_row_id
source_analysis_id
source_type
ai_generated_raw
reviewer_notes
```

### P4-3：失败样本结构化

建议新增失败样本能力。

失败类型建议：

```txt
规则未命中
规则命中但未执行
规则冲突
规则过于抽象
输出格式错误
需求目标判断错误
优先级判断错误
处理建议不可执行
```

验收标准：

```txt
用户可以对一次分析结果标记不满意
系统可以记录失败原因
系统可以从失败样本生成候选原则
候选原则必须人工通过后才 active
候选原则有来源追溯
```

---

## P5：Eval 体系收口

Eval 的目标不是展示测试用例，而是验证：

```txt
正确原则是否被命中
不相关原则是否被排除
AI 输出是否符合预期判断
输出是否符合 JSON 结构
优先级是否合理
处理建议是否可执行
```

建议至少内置 5 个 eval case：

1. 方案式诉求识别；
2. 情绪抱怨识别；
3. 明确缺陷识别；
4. 培训问题识别；
5. 规则命中验证。

验收标准：

```txt
每次改 principleRouter 后可以跑 Eval
Eval 能看出规则匹配质量是否变好或变差
Eval 结果能记录通过、失败、原因和人工备注
```

---

## 6. UI 优化方向

当前 UI 优先支撑主链路，不要先追求视觉升级。

### 原则管理页

优先展示：

```txt
原则标题
状态
优先级
适用范围
触发关键词
最近命中时间
命中次数
版本
是否候选原则
```

### 分析结果页

增加：

```txt
本次命中原则
命中原因
原则执行情况
标记失败
生成候选原则
```

### 候选原则审核页

展示：

```txt
候选原则内容
来源诉求
来源分析结果
AI 生成原因
建议触发场景
建议 checklist
人工审核备注
通过 / 拒绝
```

### 操作日志页

优先记录：

```txt
原则创建
原则更新
原则状态变更
原则命中
候选原则生成
候选原则通过 / 拒绝
Eval 运行
```

---

## 7. 本地 AI agent 执行顺序

请严格按下面顺序执行。

### Step 1：只诊断，不改代码

输出：

```txt
前端 build 是否通过
后端 build 是否通过
是否存在缺失文件
数据库初始化是否报错
principles 表字段是否完整
principle_usage / eval_cases / eval_runs 是否存在
README 与代码不一致点
```

### Step 2：只修 P0/P1

只修：

```txt
README
缺失文件
数据库 schema
migration
build 错误
```

不要改 UI，不要加新功能。

### Step 3：跑最小链路

验证：

```txt
创建原则
激活原则
分析诉求
命中原则
保存分析结果
记录原则使用
```

### Step 4：升级 principleRouter

把 `selectPrinciplesSimple` 替换成独立服务。

必须保留调试输出，不要做黑盒匹配。

### Step 5：补候选原则闭环

只有前面稳定后，再做候选原则。

### Step 6：补 Eval

用 Eval 防止以后越改越烂。

---

## 8. 禁止事项

本地 AI agent 不要做以下事情：

1. 不要在 P0/P1 完成前重构 UI；
2. 不要一次性改大量文件；
3. 不要删除已有字段；
4. 不要破坏现有 Excel 上传分析流程；
5. 不要让 AI 自动激活原则；
6. 不要把所有原则都注入分析；
7. 不要只改 README，不验证代码；
8. 不要把原则管理做成普通 CRUD 后就结束；
9. 不要把 Eval 做成页面摆设；
10. 不要引入复杂框架解决当前简单问题。

---

## 9. 最小验收用例

### 用例 1：方案式诉求

输入：

```txt
客户希望在首页增加一个导出按钮，方便下载数据。
```

期望：

```txt
识别为方案式诉求
不要直接进入开发建议
指出按钮是方案，不是目标
追问下载数据的真实使用场景
```

### 用例 2：情绪抱怨

输入：

```txt
这个系统太难用了，客户一直骂我们。
```

期望：

```txt
识别为情绪抱怨或信息不足
不能直接输出开发方案
必须追问具体任务、具体页面、失败动作、影响范围
```

### 用例 3：明确缺陷

输入：

```txt
隐患整改提交后，列表状态还是显示未整改，刷新后也不变。
```

期望：

```txt
识别为问题反馈
判断为真实需求
建议复现、确认状态流、检查接口和前端缓存
```

### 用例 4：培训问题

输入：

```txt
企业不知道三联单在哪里上传，老是问我们。
```

期望：

```txt
识别为培训问题或体验问题
不要直接判断为新增功能
区分入口不可见、流程不清晰、培训不足、权限问题
```

### 用例 5：规则命中验证

预置原则：

```txt
原则：先判断目标，再讨论方案
trigger_keywords: 按钮, 新增, 增加, 导出
```

输入：

```txt
希望新增一个导出按钮。
```

期望：

```txt
该原则必须被命中
命中原因必须包含按钮或导出
分析输出必须说明按钮是方案，不是目标
```

---

## 10. 最终目标

这个项目最终不是为了生成一份漂亮分析结果。

它真正要成为：

**把产品经理的判断规则沉淀下来，并在每次诉求分析中自动调用、验证、迭代的系统。**

如果只做到 AI 批量分析 Excel，价值有限。

如果做到规则持续进入判断过程，并从失败中更新，这个项目才有长期价值。

当前最重要的动作不是扩功能，而是把这条链路跑通：

```txt
诉求输入
  ↓
原则命中
  ↓
规则约束分析
  ↓
结果可追溯
  ↓
失败样本沉淀
  ↓
候选原则审核
  ↓
原则激活
  ↓
下一次自动生效
```

先跑通，再扩展。
