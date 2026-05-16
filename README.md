# 诉求分析 AI 流程工具

原始诉求 → 真实需求判断 → 处理建议

## 功能特性

- Excel 上传与解析
- 字段映射配置
- AI 批量分析（支持 Ollama 本地模型 / OpenAI API）
- 多维度筛选
- 详情查看
- Excel 导出

## 技术栈

**前端：**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Zustand (状态管理)
- xlsx (Excel 处理)

**后端：**
- Node.js + Express
- TypeScript
- 支持 Ollama / OpenAI API

## 快速开始

### 1. 安装依赖

```bash
# 前端
cd requirement-analyzer
npm install

# 后端
cd server
npm install
```

### 2. 启动 Ollama（本地模型）

```bash
# 安装 Ollama
brew install ollama

# 拉取模型
ollama pull qwen2.5

# 启动服务
ollama serve
```

### 3. 启动服务

```bash
# 终端 1 - 启动后端
cd server
npm run dev

# 终端 2 - 启动前端
cd requirement-analyzer
npm run dev
```

### 4. 访问

打开浏览器访问 http://localhost:5173

## 使用流程

1. **上传 Excel** - 拖拽或点击上传
2. **确认字段映射** - 系统自动识别"原始诉求"列，可手动调整
3. **配置 AI** - 默认配置适用于 Ollama，如使用 OpenAI 请修改
4. **开始分析** - 点击按钮，等待分析完成
5. **查看结果** - 筛选、查看详情
6. **导出 Excel** - 下载完整分析结果

## Excel 格式

支持的输入字段：
- ID
- 来源
- 提出人
- 客户名称
- 用户角色
- 原始诉求（核心字段）
- 所属业务模块
- 发生场景
- 重要程度
- 反馈时间
- 备注

## AI 输出字段

每条诉求会生成：
- 原始诉求摘要
- 诉求类型（真实需求/方案式诉求/问题反馈/培训问题/运营问题/个例问题/情绪抱怨/信息不足/其他）
- 是否是真需求
- 方案污染程度
- 背后真实问题
- 业务目标
- 所属业务模块
- 影响对象
- 优先级建议（P0/P1/P2/P3/暂不处理）
- 优先级理由
- 处理建议
- 追问问题
- 产品判断说明
- 风险提示
- 建议下一步

## 环境变量

### 后端 (.env)

```
PORT=3001
API_ENDPOINT=http://localhost:11434/v1/chat/completions
MODEL=qwen2.5
OPENAI_API_KEY=your-api-key  # 如果使用 OpenAI
```

### 前端

前端通过界面配置，无需环境变量。

## 扩展

后续可扩展：
- 需求池管理
- PRD 自动生成
- 组件匹配建议
- 多人协作
