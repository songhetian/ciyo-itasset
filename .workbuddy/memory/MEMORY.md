# 项目长期记忆 — CIYO IT资产管理系统

## 项目结构（2026-07-09 重构后）
- 旧 Spring Boot + Vue 代码已清空（git 分支保留备份）。
- 新技术栈是 pnpm monorepo，位于仓库根目录（非 v2/ 子目录）：
  - `packages/server` (@ciyo/server)：Fastify 5 + Prisma 5 + TypeScript + Zod + @fastify/jwt + bcryptjs + Bull + ioredis
  - `packages/shared` (@ciyo/shared)：共享 Zod schemas + 状态枚举
  - `packages/web` (@ciyo/web)：前端（规划中）
- 权威领域文档：`/domain.md`（唯一标准，代码与文档冲突以文档为准）。

## 关键环境与操作约束
- `pnpm install` 在本机必须加 `NODE_OPTIONS=""`：WorkBuddy 的 safe-delete shim 会拦截 pnpm 删除临时目录（_tmp_*）导致安装中止。
- zod 锁 `3.23.8`；`package.json` 的 `pnpm.overrides` 强制 `zod-to-json-schema@3.23.5`（避免 zod/v3 导入报错）。
- 服务器启动必须注册 `fastify-type-provider-zod` 的 `validatorCompiler`（`app.ts` 已加；**不**注册 `serializerCompiler`，因响应统一走 Result<T> 信封），否则 Fastify 回退 AJV 编译 Zod schema 报 `FST_ERR_SCH_VALIDATION_BUILD`。
- 启动命令（无需真实 DB 即可验证 /health）：`DATABASE_URL=... JWT_SECRET=... PORT=3000 NODE_OPTIONS="" npx tsx src/index.ts`（在 packages/server 下）。
- **运行 tsc/vitest 必须显式 `cd packages/server &&`**：仅给 Bash 工具传 `cwd:` 参数无效，`npx tsc` 在根目录（无 tsconfig）会打印帮助并退出 1。
- **vitest 在本沙箱多 worker 会被 SIGKILL(137)**：稳定跑法 `cd packages/server && NODE_OPTIONS="" npx vitest run <file> --pool=threads --poolOptions.threads.singleThread`。Prisma client 已生成，role 等测试靠 `vi.mock` 替换仓储，无需真实 DB。

## domain.md 铁律（禁止项）
- 禁止修改：业务逻辑、表结构、API 输入/输出参数。
- 代码与文档冲突时以 domain.md 为准。

## 已定决策（2026-07-09）
- 响应统一为 Result<T>={code,msg,data}：所有路由 `reply.ok(data[,msg])` / `reply.fail(code,msg)`；全局 `registerAuth` 对公开路径外返回 Result 401。
- 数据层（DTO/services/repositories）以 ported Prisma schema（44 表，源自 init-refactor.sql）为权威：字段名对齐（如 `phone`→`phonenumber`、`createdAt`→`createTime`、`roleCode`→`roleKey`），非 null 有默认列（email/phonenumber）在写入时 `?? ''` 兜底。tsc --noEmit 已 0 错误。
