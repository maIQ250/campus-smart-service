# 珠海科技学院校园智能服务平台

学生团队创新实践项目 · 非学校官方平台

GitHub 仓库：`maIQ250/campus-smart-service`

本项目面向珠海科技学院学生，尝试将分散的校园办事信息整理为统一入口，并通过前端演示问答帮助学生快速定位办事指南。当前仓库只包含前端，不包含真实后端、数据库或大模型接入。

## 当前状态

- React + TypeScript + Vite 前端已完成。
- 首页、AI 问答、办事指南、办事详情、服务分类和意见反馈均已实现。
- 搜索、分类筛选、连续对话、来源展示、表单校验和本地提交均可交互。
- 当前没有工作区校园资料，所有办事指南均为明确标注的前端演示数据，事项字段统一标记为“待核实”。
- AI 问答已按后端 OpenAPI 的会话、引用块和回答状态模型完成前端适配；当前默认使用明确标注的 Mock 数据。
- 意见反馈只保存在浏览器 `localStorage`，不会上传。

> 校务信息请始终以学校官方最新通知为准。在补充可靠来源前，请勿将本项目内容作为实际办事依据。

## 运行环境

- Node.js 20 或更高版本
- npm 10 或更高版本
- Windows、macOS、Linux 均可运行

本项目已在 Windows + Node.js `v26.13.0` + npm `11.20.0` 环境检查。

## 本地运行

```bash
npm install
npm run dev
```

打开终端显示的本地地址，默认是 `http://localhost:5173`。

检查和构建：

```bash
npm run typecheck
npm run build
npm run preview
```

项目同时使用 `HashRouter` 和 Vite 项目子路径 `/campus-smart-service/`，因此 GitHub Pages 上刷新子页面不需要额外的服务器回退规则。部署后的站点地址为：

```text
https://maiq250.github.io/campus-smart-service/
```

## GitHub Pages 在线部署

### 启用 GitHub Pages

首次部署前，在 GitHub 仓库完成以下设置：

1. 打开 `maIQ250/campus-smart-service` 仓库。
2. 进入 **Settings → Pages**。
3. 在 **Build and deployment** 的 **Source** 中选择 **GitHub Actions**。
4. 不需要选择 `Deploy from a branch`，构建产物由 GitHub Actions 生成。

仓库中的 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 使用 Node.js 22，依次执行：

1. 检出仓库。
2. 运行 `npm ci` 安装锁定版本的依赖。
3. 运行 `npm run typecheck`。
4. 运行 `npm run build`。
5. 将 `dist/` 上传为 GitHub Pages Artifact。
6. 使用 GitHub 官方 Pages 部署 Action 发布网站。

工作流在 `main` 分支收到 push 时自动运行，也可以在 GitHub 的 **Actions** 页面手动触发。

### 访问网站

项目是 GitHub Pages 项目站点，访问根路径为：

```text
https://maiq250.github.io/campus-smart-service/
```

由于使用 `HashRouter`，页面地址会带有 `#`。例如：

```text
https://maiq250.github.io/campus-smart-service/#/chat
https://maiq250.github.io/campus-smart-service/#/guides
https://maiq250.github.io/campus-smart-service/#/guides/course-grade-query
https://maiq250.github.io/campus-smart-service/#/feedback
```

这些地址可以直接访问和刷新，不需要下载项目或安装 Node.js。

### 自动更新网站

GitHub 的 **Settings → Pages → Source** 选择 **GitHub Actions** 后，向 `main` 分支推送新提交即可：

1. 本地完成修改并运行 `npm run typecheck`、`npm run build`。
2. 提交并推送至 GitHub `main`。
3. **Actions → Deploy to GitHub Pages** 会自动开始构建。
4. `build` 和 `deploy` Job 成功后，公开网站更新。

也可以进入 **Actions → Deploy to GitHub Pages → Run workflow** 手动重新部署当前 `main`。

### 查看 Actions 日志

1. 打开仓库的 **Actions** 页面。
2. 选择最新一次 **Deploy to GitHub Pages** 运行。
3. 在左侧依次查看 **Build** 和 **Deploy** Job。
4. 展开每一步可查看依赖安装、类型检查、构建和 Pages 发布日志。
5. 成功后，Deployment 页面会提供实际网站地址；失败时先查看红色步骤的完整日志。

当前 `.env.example` 默认使用本地模拟数据，GitHub Pages 部署不需要配置 API Key 或真实环境变量：

```env
VITE_API_MODE=mock
VITE_CAMPUS_API_BASE_URL=http://127.0.0.1:8000
```

未来接入真实后端时，再通过 GitHub Actions Secrets 或构建环境变量提供非敏感配置。不要把 API Key、Token、数据库密码写成 `VITE_` 变量，因为它们会进入公开的前端构建产物。

## 环境变量

复制 `.env.example` 为 `.env` 后按需调整：

```env
VITE_API_MODE=mock
VITE_CAMPUS_API_BASE_URL=http://127.0.0.1:8000
```

- 当前聊天服务强制使用本地 Mock；即使把 `VITE_API_MODE` 改为 `live`，本版本也不会发出聊天网络请求。
- `VITE_API_MODE` 和 `VITE_CAMPUS_API_BASE_URL` 仅作为未来真实适配的配置预留。
- 不要在 `VITE_` 变量中放置 API Key、模型密钥、数据库密码等秘密信息；所有 `VITE_` 变量都会进入前端构建产物。

当前没有真实后端，也不会发送学生会话、聊天、历史、停止或图片网络请求。

## OpenAPI 契约同步

- 源仓库：`yu-isnot-work/campus-kb`
- OpenAPI：`docs/api/openapi.yaml`
- 采用提交：`707249c5ae102f91acd5728790d842faf14ebcdf`
- 同步日期：2026-12-13

生成文件位于 [src/api/contract](src/api/contract/)：

- `schema.d.ts`
- `fixtures.ts`

这些文件由后端 OpenAPI 生成，不允许手工修改。后端契约更新后应整体替换生成文件，并同步更新 [契约说明](src/api/contract/README.md) 中的提交哈希和日期。

## 项目结构

```text
src/
├── api/
│   ├── contract/        # 后端生成的类型与 fixtures
│   ├── chatAdapter.ts   # ChatResponse 展示适配
│   └── mockChatService.ts
├── components/
│   ├── common/          # 品牌、状态、空状态、页面标题等公共组件
│   ├── chat/            # 会话侧栏、回答、来源、图片和输入组件
│   ├── guide/           # 办事指南卡片
│   └── layout/          # 桌面侧栏和移动端应用外壳
├── data/
│   ├── mockGuides.ts    # 集中管理的演示指南
│   ├── mockQuestions.ts # 常见问题
│   ├── mockFeedback.ts  # 反馈选项
│   └── serviceCategories.ts
├── hooks/
│   └── useDebouncedValue.ts
├── pages/
│   ├── HomePage.tsx
│   ├── ChatPage.tsx
│   ├── GuideListPage.tsx
│   ├── GuideDetailPage.tsx
│   ├── FeedbackPage.tsx
│   └── NotFoundPage.tsx
├── services/
│   ├── campusService.ts # 页面统一调用的服务边界
│   ├── mockCampusApi.ts # 指南与反馈本地模拟
│   └── chatService.ts   # 当前强制本地 Mock 的聊天服务
├── styles/
│   ├── variables.css
│   ├── global.css
│   ├── layout.css
│   └── pages.css
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx
```

## 如何新增办事指南

1. 先寻找可靠来源：学校官方网站、官方通知或官方办事指南。
2. 在 [src/data/mockGuides.ts](src/data/mockGuides.ts) 中新增一条 `CampusGuide` 数据。
3. 所有字段均须按来源填写。没有可靠依据的字段填写 `待核实`，不要推测材料、地点、时间、联系人或流程。
4. 有可靠依据时，将 `status` 设为 `verified`，填写 `sourceName`、`sourceUrl`、`lastVerifiedAt` 和 `sourceReferences`。
5. 没有可靠依据时，将 `status` 设为 `needs-review`，并将 `lastVerifiedAt` 留空。
6. 运行 `npm run typecheck` 和 `npm run build`。
7. 在 [docs/source-inventory.md](docs/source-inventory.md) 中同步登记资料来源或待核实项。

未来接入后端后，页面继续调用 `src/services/campusService.ts`，数据可以迁移到 API，无需重写页面组件。

## 数据真实性约定

- `verified`：只用于能够追溯到可靠官方来源，且已核对最近更新时间的条目。
- `needs-review`：尚未找到可靠依据，或来源已经过期的条目。
- 当前仓库中的全部条目均为 `needs-review`。
- 不使用看起来真实但没有来源的办理地点、时间、材料、联系方式和学校规定。
- 演示问答会明确标注为本地模拟，不冒充真实大模型生成内容。

详细登记见 [docs/source-inventory.md](docs/source-inventory.md)。

## 已完成的交互

- 首页搜索跳转办事指南并携带关键词。
- 五个校园服务分类由 `serviceCategories.ts` 数据驱动。
- 办事指南支持关键字搜索、分类筛选、URL 查询参数和空结果提示。
- 办事详情支持刷新访问，并展示材料、流程、地点、时间、联系方式、来源和核实时间。
- AI 问答支持学生会话、连续追问、结构化回答块、引用来源、鉴权图片、追问选项、五种回答状态、停止生成、历史复核、删除对话和网络错误重试。
- 意见反馈支持反馈类型、满意度、内容长度与必填项校验，成功后显示本地提交结果。
- 桌面端使用左侧导航，移动端使用抽屉导航。
- 未知路由显示 404 页面。

## 当前模拟能力

- 办事指南列表与详情：来自 `mockGuides.ts`。
- 问答内容：按 OpenAPI 示例模拟 `answered`、`clarify`、`conflict`、`no_evidence`、`evidence_only` 五种状态。
- 问答图片：通过模拟的带鉴权图片路径读取，并生成只用于 UI 测试的示例图。
- 反馈提交：写入当前浏览器 `localStorage`，键名为 `campus-service-demo-feedback`。
- 网络延迟：模拟服务加入短延时，用于演示加载状态。

## 需要后端接入的能力

- 校园指南的增删改查与真实搜索。
- 经审核的资料来源、更新时间和版本记录。
- 真实 AI 问答、检索增强与引用来源。
- 用户反馈落库、状态跟踪与回复。
- 登录、权限、审计和隐私保护。

接口约定见 [docs/api-contract.md](docs/api-contract.md)。

## 协作说明

- 当前项目通过模块划分降低多人并行开发的冲突概率。
- 提交前运行 `npm run typecheck` 和 `npm run build`。
- 不要提交 `.env`、密钥、构建产物或本地依赖目录。
- 项目已上传至 GitHub 仓库 `maIQ250/campus-smart-service`，本地 `main` 跟踪 `origin/main`。

## 已知限制

- 尚无学校官方资料，因此没有可视为真实的办事信息。
- 未接入真实后端、数据库、登录系统或大模型。
- 反馈只保存在本机当前浏览器中，清理站点数据后会丢失。
- 首页视觉由原生 CSS 构建，没有使用真实学校照片或官方标识。
