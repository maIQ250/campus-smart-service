# 校园服务 API 接口约定

本文档为前端与未来后端之间的建议契约。当前项目默认使用 `VITE_API_MODE=mock`，不会发出真实网络请求。

## 基础信息

- Base URL：`VITE_CAMPUS_API_BASE_URL`，默认 `/api`
- 数据格式：`application/json; charset=utf-8`
- 时间格式：ISO 8601 字符串，例如 `2026-12-13T10:00:00+08:00`
- 认证方式：尚未接入；正式后端需另行设计登录、权限和 CSRF 防护
- 前端不得保存或使用模型 API Key、数据库密码等秘密

## 通用响应

```ts
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
```

HTTP 非 2xx 响应应返回明确错误信息，前端服务层会将其视为请求失败。

## 核心数据类型

```ts
type GuideStatus = 'verified' | 'needs-review';

type GuideCategory =
  | 'academic'
  | 'library'
  | 'campus-life'
  | 'activities'
  | 'new-student';

interface SourceReference {
  title: string;
  url: string;
  updatedAt: string;
}

interface CampusGuide {
  id: string;
  title: string;
  category: GuideCategory;
  summary: string;
  materials: string[];
  steps: string[];
  location: string;
  officeHours: string;
  contact: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedAt: string;
  status: GuideStatus;
  sourceReferences?: SourceReference[];
  tags?: string[];
}
```

## 1. 获取办事指南

```http
GET /guides
GET /guides?keyword=成绩&category=academic
```

查询参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `keyword` | string | 否 | 搜索标题、摘要、分类、标签、材料或流程 |
| `category` | GuideCategory | 否 | 按分类筛选 |

响应：

```ts
ApiResponse<CampusGuide[]>
```

前端对应函数：`getGuides(filters?: GuideFilters)`

## 2. 获取单条指南

```http
GET /guides/:id
```

响应：

```ts
ApiResponse<CampusGuide | null>
```

如果不存在，可返回 `data: null`；也允许后端返回结构化的 404 错误。前端当前把空数据显示为未找到页面。

前端对应函数：`getGuideById(id: string)`

## 3. 搜索办事指南

```http
GET /guides/search?keyword=校园卡
```

响应：

```ts
ApiResponse<CampusGuide[]>
```

此接口为便于独立搜索能力预留。当前指南列表也可通过 `getGuides({ keyword })` 获取同样结果。

前端对应函数：`searchGuides(keyword: string)`

## 4. 获取问答结果

```http
POST /ai/answer
Content-Type: application/json
```

请求：

```ts
interface AIAnswerRequest {
  question: string;
}
```

响应：

```ts
interface AIAnswer {
  content: string;
  relatedGuides: CampusGuide[];
  sources: SourceReference[];
  matched: boolean;
}

type AIAnswerResponse = ApiResponse<AIAnswer>;
```

要求：

- 后端生成回答时应检索经过审核的指南资料。
- `sources` 必须引用真实来源，不能返回虚构链接。
- 无匹配结果时返回 `matched: false`，并给出可操作的搜索建议。
- 前端当前在接口层之外仍会显示“前端演示模式”标识；未来接入真实模型后应替换为清晰的来源与 AI 使用说明。

前端对应函数：`getAIAnswer(question: string)`

## 5. 提交反馈

```http
POST /feedback
Content-Type: application/json
```

请求：

```ts
type FeedbackType =
  | 'content-issue'
  | 'feature-suggestion'
  | 'experience';

interface FeedbackRequest {
  type: FeedbackType;
  satisfaction: number;
  content: string;
  contact: string;
}
```

响应：

```ts
interface FeedbackSubmission extends FeedbackRequest {
  id: string;
  submittedAt: string;
}

type FeedbackResponse = ApiResponse<FeedbackSubmission>;
```

后端校验建议：

- `satisfaction` 为 1 至 5 的整数。
- `content` 去除首尾空白后至少 10 个字符，并限制最大长度。
- `contact` 可为空但需限制长度。
- 不允许将用户输入直接作为 HTML 渲染。
- 增加频率限制、敏感内容处理和隐私告知。

前端对应函数：`submitFeedback(feedback: FeedbackFormData)`

## 服务层隔离

页面只从 `src/services/campusService.ts` 调用接口。数据源切换由环境变量控制：

```ts
if (API_MODE === 'mock') {
  return mockCampusApi.getGuides(filters);
}

return request<CampusGuide[]>('/guides');
```

后续接入后端时，应保持函数返回类型稳定，避免页面依赖具体的 HTTP 实现。

## 待团队确认

- API 路径前缀是否保持 `/api`。
- 是否使用统一的业务错误码。
- 指南是否需要版本、审核人和发布状态字段。
- 反馈是否需要匿名提交或登录后提交。
- AI 问答是否需要多轮上下文，以及上下文由前端还是后端保存。
- 敏感信息过滤、日志保留和隐私政策。
