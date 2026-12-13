# 前后端接口规范

前端不再维护独立的手写 HTTP 契约。

唯一接口依据：

- 仓库：`yu-isnot-work/campus-kb`
- OpenAPI：`docs/api/openapi.yaml`
- `docs/api/schema.d.ts`
- `docs/api/fixtures.ts`
- `docs/api/student.ts`
- `docs/api/README.md`
- 当前采用提交：`f97370bbf8c87821a39f95cdcd6cff1ca6fb15a9`
- 同步日期：2026-12-14
- API 版本：`v1.0.0-rc.3`

前端生成文件位于 `src/api/contract/`。`schema.d.ts` 和 `fixtures.ts` 不得手工修改，字段、路径、认证方式及响应结构必须以后端 OpenAPI 为准。

当前默认行为：

- Vite 开发环境未显式配置模式时使用本机 Live 后端。
- 静态生产构建未显式配置模式时使用 Mock，便于 GitHub Pages 演示。
- 显式设置 `VITE_API_MODE=mock` 或 `VITE_API_MODE=live` 可以覆盖默认值。
- Mock 的会话、停止、历史和图片均使用 `src/api/mockChatService.ts`。
- Mock 图片和附件由浏览器本地生成 Blob，不请求 fixtures 中的示例资源 URL。
- 指南列表、详情和反馈与聊天共用同一个学生会话；Mock 模式仍可独立运行。
- 前端不连接 PostgreSQL，也不读取或保存任何模型密钥。
- Live 只请求本机允许的 `/api/v1` 学生端路由；连接失败时不会回退 Mock。

当前学生端已接入聊天、指南分页/详情和反馈。指南通过 `GET /api/v1/guides`、`GET /api/v1/guides/{id}` 获取，反馈通过 `POST /api/v1/feedback` 提交并使用 `submission_id` 幂等重试。
