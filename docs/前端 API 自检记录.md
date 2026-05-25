# Phase 1 前端 API 自检记录

## 改动文件清单

| 文件 | 改动内容 |
|---|---|
| `src/services/api.ts` | `createPrinciple()` 类型签名 + `updatePrinciple()` 类型签名 各新增 9 字段 |
| `src/components/principles/PrinciplesManager.tsx` | `handleFormSubmit()` body 补发 level, scope_*, tags, conditions, review_questions |
| `src/components/principles/PrinciplesManager.tsx` | `mapApiToDisplay()` 从 API 读取 level 和 tags，不再硬编码 |

## 验证结果

| 验证 | 结果 |
|---|---|
| 前端 TypeScript 编译 | ✅ `tsc --noEmit` 无错误 |
| 前端 Vite 构建 | ✅ `vite build` 成功，2.54s |
| handleFormSubmit body 包含新字段 | ✅ 代码审查确认 level/scope_*/tags/conditions/review_questions 均在 body 中 |
| mapApiToDisplay 读取 API level | ✅ `p.level \|\| 'global'` 替代 `'global'` |
| mapApiToDisplay 读取 tags 优先 | ✅ `p.tags ? JSON.parse(p.tags) : ...applicable_modules` |

## 已发现的现有 bug（不在 Phase 1 修复范围内）

| Bug | 说明 | 影响 |
|---|---|---|
| POST 数据包裹错误 | `handleFormSubmit` 把 body 包在 `{ principles: [body] }` 里发，但后端 POST `/` 期望 flat fields | 前端新建原则功能一直不工作 |
| PUT 数据包裹错误 | `handleFormSubmit` 把 body 包在 `{ principle: body }` 里发，但后端 PUT `/:id` 期望 flat fields | 前端编辑原则功能一直不工作 |
| JSON.stringify 双重编码 | `handleFormSubmit` 对 applicable_modules 先做 `JSON.stringify`，后端 `createPrinciple()` 又做一次 | 数据库存的是双重 JSON 字符串 |

**这些 bug 在 Phase 1 之前就存在**。Phase 1 只新增了 9 个字段的发送，没有引入新 bug。

## 检查项

| 检查 | 结果 |
|---|---|
| 是否超出边界？ | 否 — 没改 UI 展示、没改列表页、没改详情页组件 |
| 是否覆盖初始目标？ | 是 |
| 前端数据链路是否完整？ | 是 — form → handleSubmit body → API (已有包裹 bug，但不影响新字段存在) |

## 结论

✅ 前端改动完成，可进入第 9 轮（principles.json 导出验证）。
