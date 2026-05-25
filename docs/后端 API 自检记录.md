# Phase 1 后端 API 自检记录

## 改动文件清单

| 文件 | 改动内容 |
|---|---|
| `server/src/types/index.ts` | Principle interface 新增 9 字段 |
| `server/src/services/database.ts` | `createPrinciple()` 接受 9 新参数，INSERT 18 列 |
| `server/src/services/database.ts` | `updatePrinciple()` 新增 7 个 setClause 分支 |
| `server/src/services/database.ts` | `batchUpdatePrinciples()` 新增 4 个 scope 分支 |
| `server/src/routes/principles.ts` | `POST /` handler 解析 9 新字段 |
| `server/src/routes/principles.ts` | `POST /batch` handler 解析 9 新字段 |
| `server/src/routes/principles.ts` | `PUT /:id` handler 解析 9 新字段 |

## 验证结果

| 验收标准 | 结果 | 方式 |
|---|---|---|
| AC2: 新建原则时 9 个新字段入库，GET 返回正确 | ✅ | POST (含 level=project, tags=...) → GET → 验证所有字段值正确 |
| AC3: 编辑原则时新字段更新正确 | ✅ | PUT (改 title) → GET → title 变了，新字段保留 |
| AC4: 旧数据编辑保存后新字段保留 DEFAULT | ✅ | 编辑旧原则 p1（只发 title）→ level 仍为 global, tags 仍为 [] |
| AC5: 旧 API 请求（不带新字段）不破坏已有数据 | ✅ | 同 AC4 — PUT 不带 level → 原有值保留 |
| 后端 TypeScript 编译 | ✅ | `tsc --noEmit` 无错误 |
| 服务器构建 | ✅ | `tsc --project server/tsconfig.json` 成功 |
| 服务器启动/重启 | ✅ | PM2 restart 正常 |

## 检查项

| 检查 | 结果 |
|---|---|
| 是否超出边界？ | 否 — 没改 UI、没改 batch.ts、没改 analyze.ts、没加 Phase 2+ 字段 |
| 是否覆盖初始目标？ | 是 — 9 个字段已能入库、返回、编辑 |
| 是否破坏已有功能？ | 否 — 旧 API 请求兼容，旧数据 DEFAULT 值正确 |
| 是否有未经验证的假设？ | AC6 (principles.json 导出) 将在第 9 轮验证 |

## 结论

✅ 后端 API 改动完成，可进入下一轮（前端提交链路修复）。
