# 珠海科技学院校园智能服务平台

学生团队创新实践项目 · 非学校官方平台

GitHub 仓库：`maIQ250/campus-smart-service`

本项目面向珠海科技学院学生，尝试将分散的校园办事信息整理为统一入口，并通过前端问答帮助学生快速定位办事指南。仓库只包含前端；本机联调时连接队友的 FastAPI 服务，静态演示构建继续使用 Mock。

## 当前状态

- React + TypeScript + Vite 前端已完成。
- 首页、AI 问答、办事指南、办事详情、服务分类和意见反馈均已实现。
- 搜索、分类筛选、连续对话、来源展示、表单校验和本地提交均可交互。
- Mock 模式下的办事指南继续明确标注为演示数据；Live 模式从本机校园知识库读取当前公开指南。
- 首页、指南、聊天和反馈已按后端 OpenAPI `v1.0.0-rc.3` 完成 Live/Mock 适配，并共享同一学生会话。
- Vite 开发环境默认连接本机 Live 后端；未配置模式的静态生产构建默认使用 Mock。
- Mock 反馈保存在浏览器 `localStorage`；Live 模式收到后端回执后才显示成功。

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

GitHub Pages 是没有本机 FastAPI 的静态环境，因此公开部署应显式使用 Mock：

```env
VITE_API_MODE=mock
VITE_CAMPUS_API_BASE_URL=http://127.0.0.1:8000
```

也可以在构建时设置同名环境变量。不要把 API Key、Token、数据库密码写成 `VITE_` 变量，因为它们会进入公开的前端构建产物。

## 环境变量

复制 `.env.example` 为 `.env.local` 后进行本机覆盖：

```env
VITE_API_MODE=live
VITE_CAMPUS_API_BASE_URL=http://127.0.0.1:8000
```

- `VITE_API_MODE=live`：连接本机 FastAPI。
- `VITE_API_MODE=mock`：使用纯本地演示服务。
- 未配置时，`npm run dev` 默认 `live`，生产构建默认 `mock`，避免 GitHub Pages 公开页面意外请求访客本机。
- 修改 Vite 环境变量后需要重启开发服务器；静态构建需要重新构建。
- 不要在 `VITE_` 变量中放置 API Key、模型密钥、数据库密码等秘密信息；所有 `VITE_` 变量都会进入前端构建产物。

Live 模式下浏览器只请求配置的 `/api/v1` 学生端路由，学生令牌只保存在内存。后端不可用时显示连接错误，不自动回退 Mock。

### 本机 Live 联调

后端在后端仓库根目录启动：

```powershell
.\.venv\Scripts\python.exe -m campus_db.api --demo
```

前端复制 `.env.example` 为 `.env.local`，确认：

```env
VITE_API_MODE=live
VITE_CAMPUS_API_BASE_URL=http://127.0.0.1:8000
```

然后运行：

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

打开页面后，浏览器 Network 面板应看到发往 `/api/v1/health`、`/api/v1/session`、`/api/v1/guides`、`/api/v1/chat` 和 `/api/v1/feedback` 的本机请求。五个页面共用同一个短期学生令牌，模型密钥始终只由后端读取。

## OpenAPI 契约同步

- 源仓库：`yu-isnot-work/campus-kb`
- OpenAPI：`docs/api/openapi.yaml`
- 分支：`backend`
- 采用提交：`f97370bbf8c87821a39f95cdcd6cff1ca6fb15a9`
- 同步日期：2026-12-14
- API 版本：`v1.0.0-rc.3`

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
│   └── chatService.ts   # Live/Mock 聊天服务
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

页面通过 `src/services/campusService.ts` 获取指南；Live 模式由 `src/api/guideAdapter.ts` 映射后端字段。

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
- 办事指南支持后端分页、关键字搜索、分类筛选、URL 查询参数、加载更多和过期请求取消。
- 办事详情支持直接刷新、错误重试、空字段提示、补充来源和返回聊天/关联反馈。
- AI 问答支持 Live/Mock 切换、学生会话、对话内历史列表、连续追问、结构化回答块、手册引用、鉴权图片和附件、追问选项、五种回答状态、停止生成、历史复核、删除对话和网络错误重试。
- 意见反馈支持指南关联、Unicode 长度校验、提交回执和同一 `submission_id` 的幂等重试。
- 桌面端使用左侧导航，移动端使用抽屉导航。
- 未知路由显示 404 页面。

## 当前模拟能力

- Mock 办事指南列表与详情：来自 `mockGuides.ts`，返回与 Live 一致的分页结构。
- 问答内容：按 OpenAPI 示例模拟 `answered`、`clarify`、`conflict`、`no_evidence`、`evidence_only` 五种状态。
- 问答图片：通过模拟的带鉴权图片路径读取，并生成只用于 UI 测试的示例图。
- 问答附件：使用本地生成的演示 PDF，不请求虚构服务器地址。
- Mock 反馈提交：写入当前浏览器 `localStorage`，支持相同提交编号返回原回执。
- 网络延迟：模拟服务加入短延时，用于演示加载状态。

## 后端协作状态

- 学生端健康检查、共享会话、指南分页/详情、反馈、问答、停止、历史、图片和附件接口已按后端 OpenAPI 接入。
- 后端启动、模型配置和数据库密钥均由后端同学维护。
- 真实问答效果、模型响应和本机数据库仍需在 backend 分支联调验收。

## 尚需扩展的能力

- 经审核的资料来源、更新时间和版本记录。
- 反馈处理状态跟踪与回复。
- 登录、权限、审计和隐私保护。

接口约定见 [docs/api-contract.md](docs/api-contract.md)。

## 协作说明

- 当前项目通过模块划分降低多人并行开发的冲突概率。
- 提交前运行 `npm run typecheck` 和 `npm run build`。
- 不要提交 `.env`、密钥、构建产物或本地依赖目录。
- 项目已上传至 GitHub 仓库 `maIQ250/campus-smart-service`，本地 `main` 跟踪 `origin/main`。

## 已知限制

- 尚无学校官方资料，因此没有可视为真实的办事信息。
- 公开 GitHub Pages 默认使用 Mock；真实后端只用于本机联调。
- 真实指南内容、真实数据库反馈和模型回答仍需在 backend 分支演示库及真库中复验。
- Mock 反馈只保存在本机当前浏览器中，清理站点数据后会丢失。
- 首页视觉由原生 CSS 构建，没有使用真实学校照片或官方标识。
