# 珠海科技学院校园智能服务平台

学生团队创新实践项目 · 非学校官方平台

GitHub 仓库：`maIQ250/campus-smart-service`

本项目面向珠海科技学院学生，尝试将分散的校园办事信息整理为统一入口，并通过前端演示问答帮助学生快速定位办事指南。当前仓库只包含前端，不包含真实后端、数据库或大模型接入。

## 当前状态

- React + TypeScript + Vite 前端已完成。
- 首页、AI 问答、办事指南、办事详情、服务分类和意见反馈均已实现。
- 搜索、分类筛选、连续对话、来源展示、表单校验和本地提交均可交互。
- 当前没有工作区校园资料，所有办事指南均为明确标注的前端演示数据，事项字段统一标记为“待核实”。
- AI 问答使用本地关键词匹配，不调用任何外部模型。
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

如果未来把 `dist/` 部署到静态托管平台，请配置 SPA history fallback，把未知路径回退到 `index.html`；否则直接刷新 `/guides/:id` 等深层链接时可能由托管平台返回 404。使用 `npm run preview` 时，Vite 已自动处理该回退。

## 环境变量

复制 `.env.example` 为 `.env` 后按需调整：

```env
VITE_API_MODE=mock
VITE_CAMPUS_API_BASE_URL=/api
```

- `VITE_API_MODE=mock`：使用本地模拟服务，当前默认值。
- `VITE_API_MODE=live`：通过 `VITE_CAMPUS_API_BASE_URL` 请求未来后端。
- 不要在 `VITE_` 变量中放置 API Key、模型密钥、数据库密码等秘密信息；所有 `VITE_` 变量都会进入前端构建产物。

当前没有真实后端。切换为 `live` 后，需要由后端实现 [docs/api-contract.md](docs/api-contract.md) 中约定的接口。

## 项目结构

```text
src/
├── components/
│   ├── common/          # 品牌、状态、空状态、页面标题等公共组件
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
│   └── mockCampusApi.ts # 本地模拟实现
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
- AI 问答支持连续对话、常见问题、回车发送、Shift + Enter 换行、加载状态、清空对话、相关指南和来源展示。
- 意见反馈支持反馈类型、满意度、内容长度与必填项校验，成功后显示本地提交结果。
- 桌面端使用左侧导航，移动端使用抽屉导航。
- 未知路由显示 404 页面。

## 当前模拟能力

- 办事指南列表与详情：来自 `mockGuides.ts`。
- 问答内容：按标题、分类、标签与问题文本做简单关键词匹配。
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
- 首次检查时工作区没有 Git 仓库；本次已初始化本地 `main` 分支，但没有添加 remote、没有创建提交，也没有推送代码。队友可按团队现有 GitHub 仓库约定自行配置 remote。

## 已知限制

- 尚无学校官方资料，因此没有可视为真实的办事信息。
- 未接入真实后端、数据库、登录系统或大模型。
- 反馈只保存在本机当前浏览器中，清理站点数据后会丢失。
- 首页视觉由原生 CSS 构建，没有使用真实学校照片或官方标识。
