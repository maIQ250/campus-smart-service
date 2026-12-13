# 前后端接口规范

前端不再维护独立的手写 HTTP 契约。

唯一接口依据：

- 仓库：`yu-isnot-work/campus-kb`
- OpenAPI：`docs/api/openapi.yaml`
- `docs/api/schema.d.ts`
- `docs/api/fixtures.ts`
- `docs/api/student.ts`
- `docs/api/README.md`
- 当前采用提交：`707249c5ae102f91acd5728790d842faf14ebcdf`
- 同步日期：2026-12-13

前端生成文件位于 `src/api/contract/`。`schema.d.ts` 和 `fixtures.ts` 不得手工修改，字段、路径、认证方式及响应结构必须以后端 OpenAPI 为准。

当前版本不会调用真实后端：

- 聊天室、会话、停止、历史、删除和图片均使用 `src/api/mockChatService.ts`。
- Mock 图片由浏览器本地生成 Blob，不请求 fixtures 中的示例图片 URL。
- 指南和反馈继续使用各自原有 Mock 数据。
- 不连接 FastAPI、PostgreSQL 或任何大模型服务。

未来联调时应先确认后端 HTTP 路由已经实现，再由双方共同确认新的 OpenAPI 提交哈希，然后通过独立适配层接入。不得用管理员检索接口代替学生端指南接口。
