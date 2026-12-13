# OpenAPI 契约同步说明

- 源仓库：`yu-isnot-work/campus-kb`
- OpenAPI 路径：`docs/api/openapi.yaml`
- 采用提交：`f97370bbf8c87821a39f95cdcd6cff1ca6fb15a9`
- 同步日期：2026-12-14
- API 版本：`v1.0.0-rc.3`

本目录文件来自后端生成的：

- `docs/api/schema.d.ts`
- `docs/api/fixtures.ts`

`schema.d.ts` 和 `fixtures.ts` 为同步文件，不应手工修改。后端更新 OpenAPI 并重新生成文件后，应整体替换本目录对应文件，并同步更新本说明中的提交哈希和日期。

前端聊天、指南和反馈类型通过 `components["schemas"]` 引用生成定义；示例数据由 `fixtures.ts` 驱动。当前包含指南分页与详情、反馈回执、附件、手册引用、Markdown 来源和可空来源链接。不得在前端增删或改名后端契约字段。
