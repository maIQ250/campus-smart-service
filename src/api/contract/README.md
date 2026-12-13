# OpenAPI 契约同步说明

- 源仓库：`yu-isnot-work/campus-kb`
- OpenAPI 路径：`docs/api/openapi.yaml`
- 采用提交：`707249c5ae102f91acd5728790d842faf14ebcdf`
- 同步日期：2026-12-13

本目录文件来自后端生成的：

- `docs/api/schema.d.ts`
- `docs/api/fixtures.ts`

`schema.d.ts` 和 `fixtures.ts` 为同步文件，不应手工修改。后端更新 OpenAPI 并重新生成文件后，应整体替换本目录对应文件，并同步更新本说明中的提交哈希和日期。

前端聊天类型通过 `components["schemas"]` 引用生成定义；示例状态通过 `fixtures.ts` 的 `replies` 和 `unavailable` 数据驱动。不得在前端增删或改名后端契约字段。
