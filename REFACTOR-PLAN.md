# CIYO IT资产管理系统 - 重构执行手册

> 基于全量问题诊断报告 + domain.md 权威契约 + 架构深度化审查
> 生成时间：2026-07-09
> 状态追踪：[ ] 未开始 | [~] 进行中 | [x] 已完成

---

## 核心约束（domain.md 铁律）

- ❌ 不修改数据库表名、字段名、字段类型、约束关系
- ❌ 不修改接口路径、请求参数名/类型、返回字段名/类型
- ❌ 不修改状态流转规则、编号生成规则、库存计算规则
- ✅ 可以优化实现方式（事务、软删除、类型安全）
- ✅ 可以提取基类、统一工具、消除重复
- ✅ 可以添加索引、修复字段名拼写错误

---

## 总体进度

### 按候选方案

| 候选方案 | 任务数 | 已完成 | 进度 |
|---------|--------|--------|------|
| 候选 5：分阶段路线图（执行框架） | — | — | 贯穿始终 |
| 候选 2：全局能力统一封装 | 5 | 4 | 80% |
| 候选 3：数据库批量优化 | 6 | 6 | 100% |
| 候选 1：分层重塑与循环依赖消除 | 4 | 1 | 25% |
| 候选 4：公共重复逻辑统一抽离 | 3 | 0 | 0% |
| 候选 6：shared 包契约统一 | 3 | 0 | 0% |
| 业务逻辑修复（高风险隔离） | 3 | 0 | 0% |
| **合计** | **24** | **12** | **50%** |

### 按执行阶段

| 阶段 | 风险等级 | 包含任务 |
|------|---------|---------|
| Phase 1 基础设施层 | 零 ~ 低 | 候选6-6.1, 候选2-2.1/2.2/2.3 |
| Phase 2 数据安全层 | 中低 ~ 中 | 候选3-3.1/3.2/3.3/3.4/3.5/3.6 |
| Phase 3 架构基类层 | 中 | 候选1-1.1/1.2/1.3/1.4, 候选4-4.1/4.2/4.3 |
| Phase 4 业务逻辑 | 高 | 业务-1/2/3 |

---

## 候选 5：分阶段路线图（执行框架，贯穿始终）

### 风险隔离策略

```
低风险模块（先行迁移）：brand → role → accessory → model
中风险模块（需集成测试）：user → failure → maintenance → stocktake
高风险模块（最后处理，单独分支）：device（核心表，关联最多）
新建模块（不受历史影响）：allocation → apply → assets-report → operation-log
```

### 四阶段路线图

| 阶段 | 内容 | 风险 | 前置条件 |
|------|------|------|---------|
| Phase 1 基础设施层 | 修复 broken import、Fastify 类型、Prisma 错误码、统一分页 | 零~低 | 项目可正常构建 |
| Phase 2 数据安全层 | 字段名修复、软删除、索引、N+1、游标分页 | 中低~中 | Phase 1 完成 |
| Phase 3 架构基类层 | BaseRepository、BaseService、路由工厂、跨模块接口化 | 中 | Phase 1+2 完成 |
| Phase 4 业务逻辑 | 事务包裹、状态流转、数据权限 | 高 | Phase 1+2+3 完成 |

---

## 候选 2：全局能力统一封装（异常/日志/校验/分页/事务）

> 首选改造方向 — 为其他所有候选提供基础设施
> 风险等级：零 ~ 低
> 前置条件：项目可正常构建、测试全部通过
> 执行顺序：严格按编号执行

---

### 任务 2.1：扩展 Fastify 类型声明（消除 as any）

| 属性 | 值 |
|------|-----|
| 风险等级 | 极低 |
| 对应问题 | B10 JWT payload 字段名不一致 |
| 影响文件 | `backend/src/plugins/auth.ts`、9个 routes.ts |
| 状态 | [x] 已完成 |

**问题描述**：
- `(request.user as any).userId` 重复 4 处（device、stocktake、failure routes）
- `Number((request.params as { id: string }).id)` 重复 20+ 处
- 缺少 FastifyRequest.user 类型声明

**执行步骤**：

1. 在 `backend/src/plugins/auth.ts` 中添加类型声明：

```typescript
declare module 'fastify' {
  interface FastifyRequest {
    user: {
      userId: number
      userName: string
      dataScope: string
      deptId: number
    }
  }
}
```

2. 在各路由的 schema 中添加 params 校验：

```typescript
// 在 schema.ts 中添加
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive()
})

// 在 routes.ts 中使用
schema: {
  params: idParamSchema
}
```

3. 替换所有 `Number(request.params.id)` 为 `request.params.id`
4. 替换所有 `(request.user as any).userId` 为 `request.user.userId`

**需要修改的文件清单**：
- [ ] `backend/src/plugins/auth.ts`
- [ ] `backend/src/modules/accessory/routes.ts`
- [ ] `backend/src/modules/brand/routes.ts`
- [ ] `backend/src/modules/device/routes.ts`
- [ ] `backend/src/modules/failure/routes.ts`
- [ ] `backend/src/modules/maintenance/routes.ts`
- [ ] `backend/src/modules/model/routes.ts`
- [ ] `backend/src/modules/role/routes.ts`
- [ ] `backend/src/modules/stocktake/routes.ts`
- [ ] `backend/src/modules/user/routes.ts`

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] 无 TypeScript 类型错误
- [ ] 0 处 `request.user as any`
- [ ] 0 处 `Number(request.params.id)`（改为 schema 校验）
- [ ] 全量测试通过

---

### 任务 2.2：error-handler 增加 Prisma 错误码映射

| 属性 | 值 |
|------|-----|
| 风险等级 | 极低 |
| 对应问题 | S5 错误处理不统一 |
| 影响文件 | `backend/src/plugins/error-handler.ts` |
| 状态 | [x] 已完成 |

**问题描述**：
`error-handler.ts` 未处理 Prisma 特定错误码，导致每个 Repository 不得不用 `findById` 预检查存在性（16+处重复）。

**执行步骤**：

1. 在 `backend/src/plugins/error-handler.ts` 中添加 Prisma 错误码处理：

```typescript
import { Prisma } from '@prisma/client'

// 在 setErrorHandler 中添加
if (error instanceof Prisma.PrismaClientKnownRequestError) {
  switch (error.code) {
    case 'P2025': // Record not found
      return reply.code(404).send({
        code: 404,
        msg: '记录不存在',
        data: null
      })
    case 'P2002': // Unique constraint violation
      return reply.code(409).send({
        code: 409,
        msg: '数据已存在',
        data: null
      })
    default:
      app.log.error(`Prisma error: ${error.code}`)
      return reply.code(500).send({
        code: 500,
        msg: '服务器内部错误',
        data: null
      })
  }
}
```

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 手动验证：删除一个不存在的 ID，应返回 404 而非 500
```

**完成标准**：
- [ ] P2025 错误返回 404 状态码和统一响应格式
- [ ] P2002 错误返回 409 状态码和统一响应格式
- [ ] 全量测试通过

---

### 任务 2.3：统一分页 schema（9模块引用 shared）

| 属性 | 值 |
|------|-----|
| 风险等级 | 低 |
| 对应问题 | C1 参数校验不一致 |
| 影响文件 | `shared/src/schemas/page.ts`、9 个模块的 schema.ts |
| 状态 | [ ] 未开始 |

**问题描述**：
- `shared/src/schemas/page.ts` 已定义 `pageQuerySchema`，但 0 个模块引用
- 9 个模块各自重写 `pageNum/pageSize/keyword/status` 字段
- shared 版本 `pageSize.max(1000)`，模块版本 `pageSize.max(100)`，不一致

**执行步骤**：

1. 统一 `shared/src/schemas/page.ts` 的约束：将 `pageSize.max(1000)` 改为 `pageSize.max(100)`

2. 在 `shared/src/schemas/page.ts` 中添加分页响应 schema：

```typescript
export const pageResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) => z.object({
  list: z.array(itemSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})
```

3. 逐个模块替换为引用 shared 的 schema：

```typescript
import { pageQuerySchema } from '@ciyo/shared'

export const deviceListQuerySchema = pageQuerySchema.extend({
  status: z.string().optional(),
  categoryId: z.coerce.number().optional(),
  deptId: z.coerce.number().optional()
})
```

**需要修改的文件清单**：
- [ ] `shared/src/schemas/page.ts`
- [ ] `backend/src/modules/accessory/schema.ts`
- [ ] `backend/src/modules/brand/schema.ts`
- [ ] `backend/src/modules/device/schema.ts`
- [ ] `backend/src/modules/failure/schema.ts`
- [ ] `backend/src/modules/maintenance/schema.ts`
- [ ] `backend/src/modules/model/schema.ts`
- [ ] `backend/src/modules/role/schema.ts`
- [ ] `backend/src/modules/stocktake/schema.ts`
- [ ] `backend/src/modules/user/schema.ts`

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 验证分页参数行为不变：pageNum=1, pageSize=10 的返回结果与改造前一致
```

**完成标准**：
- [ ] 9 个模块都引用 `shared/src/schemas/page.ts`
- [ ] 分页参数行为与改造前完全一致
- [ ] 全量测试通过

---

### 任务 2.4：事务工具函数

| 属性 | 值 |
|------|-----|
| 风险等级 | 极低 |
| 对应问题 | S1/S2/S3 事务缺失（前置准备） |
| 影响文件 | `backend/src/lib/transaction.ts`（新建） |
| 状态 | [x] 已完成 |

**问题描述**：
所有写操作（升级/故障/维修）均无事务保护，需要先提供事务工具函数，为后续业务逻辑修复铺路。

**执行步骤**：

1. 新建 `backend/src/lib/transaction.ts`：

```typescript
import { PrismaClient } from '@prisma/client'
import { prisma } from './prisma'

export async function withTransaction<T>(
  fn: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(fn)
}
```

2. 确认 `backend/src/lib/prisma.ts` 中导出了 prisma 单例

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] `backend/src/lib/transaction.ts` 创建完成
- [ ] `withTransaction` 函数可正常导入
- [ ] 全量测试通过

---

### 任务 2.5：结构化日志（脱敏错误信息）

| 属性 | 值 |
|------|-----|
| 风险等级 | 低 |
| 对应问题 | S5 错误日志泄露敏感信息 |
| 影响文件 | `backend/src/plugins/error-handler.ts`、`backend/src/lib/logger.ts`（新建） |
| 状态 | [x] 已完成 |

**问题描述**：
`app.log.error(error)` 会打印完整错误堆栈，可能包含请求参数等敏感数据。

**执行步骤**：

1. 新建 `backend/src/lib/logger.ts`：

```typescript
import { FastifyLoggerInstance } from 'fastify'

export function structuredLog(
  logger: FastifyLoggerInstance,
  level: 'info' | 'warn' | 'error',
  module: string,
  action: string,
  message: string,
  meta?: Record<string, unknown>
) {
  logger[level]({ module, action, message, ...meta })
}
```

2. 在 `error-handler.ts` 中修改日志输出：

```typescript
// 修改前
app.log.error(error)

// 修改后
app.log.error({
  module: 'error-handler',
  action: 'unhandled',
  message: error instanceof Error ? error.message : 'Unknown error',
  code: error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined
})
```

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] 错误日志不包含完整请求参数
- [ ] 日志按 `{level, module, action, message}` 结构化输出
- [ ] 全量测试通过

---

## 候选 3：数据库批量优化（索引/N+1/软删除/游标分页）

> 风险等级：中低 ~ 中
> 前置条件：候选 2 全部完成且验证通过
> 执行顺序：严格按编号执行

---

### 任务 3.1：修复 Prisma 字段名错误

| 属性 | 值 |
|------|-----|
| 风险等级 | 中低 |
| 对应问题 | D4 字段名不匹配 |
| 影响文件 | 7 个 repository.ts、3 个 schema.ts、3 个 service.ts |
| 状态 | [x] 已完成 |

**问题描述**：
由于 `prisma as any` 完全绕过类型检查，以下字段名错误被隐藏：

| 位置 | 错误字段 | 正确字段 | Prisma 模型 |
|------|---------|---------|-------------|
| accessory/repository.ts | `createdAt` | `createTime` | Accessory |
| brand/repository.ts | `createdAt` | `createTime` | Brand |
| device/repository.ts | `createdAt` | `createTime` | Device |
| failure/repository.ts | `createdAt` | `createTime` | Fault |
| maintenance/repository.ts | `createdAt` | `createTime` | Repair |
| model/repository.ts | `createdAt` | `createTime` | Model |
| stocktake/repository.ts | `createdAt` | `createTime` | Inventory |
| brand/schema.ts | `status` | （不存在） | Brand |
| brand/schema.ts | `remark` | `description` | Brand |
| brand/schema.ts | `createdAt` | `createTime` | Brand |
| brand/schema.ts | `updatedAt` | `updateTime` | Brand |
| device/schema.ts | `serial` | `serialNumber` | Device |
| device/schema.ts | `assetStatus` | `assetsStatus` | Device |

**执行步骤**：

1. 逐个修复 orderBy 字段名（7 个 repository.ts 的 findAll 方法）
2. 修复 brand/schema.ts 的字段名
3. 修复 brand/service.ts 的 toResponse 字段映射
4. 修复 device/schema.ts 的字段名
5. 移除 `prisma as any`，让 TypeScript 帮你检查（先从 brand 开始）

**重要**：移除 `prisma as any` 后，TypeScript 编译会暴露更多隐藏错误，需要逐个修复。

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 手动验证：列表查询按时间倒序排列是否正确
```

**完成标准**：
- [ ] 所有 orderBy 使用正确的字段名（`createTime`）
- [ ] Brand schema 字段与 Prisma 模型一致
- [ ] Device schema 字段与 Prisma 模型一致
- [ ] `prisma as any` 从 brand 模块移除（类型安全）
- [ ] 全量测试通过

---

### 任务 3.2：添加软删除过滤（查询自动注入 deleted: false）

| 属性 | 值 |
|------|-----|
| 风险等级 | 中低 |
| 对应问题 | B4 物理删除 / D2 逻辑删除未过滤 |
| 影响文件 | 9 个 repository.ts |
| 状态 | [x] 已完成 |

**问题描述**：
Prisma schema 中 16 个 ITAM 表都有 `deleted Boolean @default(false)` 列，但代码完全不过滤，所有查询都会返回已删除的记录。

**执行步骤**：

1. 创建软删除工具函数 `backend/src/lib/soft-delete.ts`：

```typescript
export function withSoftDelete<T extends Record<string, unknown>>(where: T): T & { deleted: boolean } {
  return { ...where, deleted: false }
}
```

2. 逐个模块修改 repository.ts 的 findAll 方法：

```typescript
// 修改前
const where: any = {}

// 修改后
const where: any = { deleted: false }
```

3. 修改 findById 方法：

```typescript
// 修改前
findUnique({ where: { id } })

// 修改后
findUnique({ where: { id, deleted: false } })
```

4. 注意系统表（User/Role）使用 `delFlag` 而非 `deleted`：
   - User 表：`delFlag: '0'` 表示未删除
   - Role 表：`delFlag: '0'` 表示未删除

**需要修改的文件清单**：
- [ ] `backend/src/modules/accessory/repository.ts`
- [ ] `backend/src/modules/brand/repository.ts`
- [ ] `backend/src/modules/device/repository.ts`
- [ ] `backend/src/modules/failure/repository.ts`
- [ ] `backend/src/modules/maintenance/repository.ts`
- [ ] `backend/src/modules/model/repository.ts`
- [ ] `backend/src/modules/stocktake/repository.ts`
- [ ] `backend/src/modules/user/repository.ts`（用 delFlag）
- [ ] `backend/src/modules/role/repository.ts`（用 delFlag）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 手动验证：删除一条记录后，列表查询不应再返回该记录
```

**完成标准**：
- [ ] 9 个模块的 findAll 都过滤已删除记录
- [ ] 9 个模块的 findById 都过滤已删除记录
- [ ] 全量测试通过

---

### 任务 3.3：硬删除改软删除（remove 方法改造）

| 属性 | 值 |
|------|-----|
| 风险等级 | 中 |
| 对应问题 | B4 物理删除 |
| 影响文件 | 8 个 repository.ts |
| 状态 | [x] 已完成 |

**问题描述**：
所有 `remove` 方法都使用 `prisma.X.delete()` 硬删除，违反 domain.md 第7.9节"删除操作为逻辑删除"的规定。

**执行步骤**：

1. 逐个模块修改 remove 方法：

```typescript
// 修改前
async remove(id: number): Promise<boolean> {
  const entity = await this.findById(id)
  if (!entity) return false
  await (this.prisma as any).X.delete({ where: { id } })
  return true
}

// 修改后
async remove(id: number): Promise<boolean> {
  try {
    await (this.prisma as any).X.update({
      where: { id },
      data: { deleted: true }
    })
    return true
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return false
    }
    throw error
  }
}
```

2. User/Role 模块使用 delFlag：`data: { delFlag: '1' }`

3. 关联表的 deleteMany 也要改为软删除：
   - accessory/repository.ts 的 brands.deleteMany → updateMany({ data: { deleted: true } })
   - model/repository.ts 的 accessories.deleteMany → 同上
   - device/repository.ts 的 deviceAccessory.deleteMany → 同上

**需要修改的文件清单**：
- [ ] `backend/src/modules/accessory/repository.ts`
- [ ] `backend/src/modules/brand/repository.ts`
- [ ] `backend/src/modules/device/repository.ts`
- [ ] `backend/src/modules/model/repository.ts`
- [ ] `backend/src/modules/role/repository.ts`（delFlag）
- [ ] `backend/src/modules/user/repository.ts`（delFlag）
- [ ] `backend/src/modules/failure/repository.ts`（如果有）
- [ ] `backend/src/modules/maintenance/repository.ts`（如果有）
- [ ] `backend/src/modules/stocktake/repository.ts`（如果有）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 手动验证：调用删除接口，数据库中记录仍存在但 deleted=true
```

**完成标准**：
- [ ] 8 个模块的 remove 都是逻辑删除
- [ ] 删除后记录仍存在于数据库中
- [ ] 删除后列表查询不再返回该记录（配合 3.2 的过滤）
- [ ] 全量测试通过

---

### 任务 3.4：添加缺失复合索引

| 属性 | 值 |
|------|-----|
| 风险等级 | 低 |
| 对应问题 | D4/D5/D6 缺少索引 |
| 影响文件 | `backend/prisma/schema.prisma` |
| 状态 | [x] 已完成 |

**执行步骤**：

1. 在 `schema.prisma` 中添加以下索引：

```prisma
model Device {
  // ... 现有字段 ...
  @@index([deptId, assetsStatus, deleted])
  @@index([categoryId, assetsStatus, deleted])
  @@index([modelId, deleted])
}

model Apply {
  @@index([applicantId, status])
  @@index([applyType, status])
}

model DeviceUpgrade {
  @@index([deviceId, createTime])
}

model Allocation {
  @@index([deviceId, status])
  @@index([userId, status])
}
```

2. 生成 migration：

```bash
cd backend && pnpm prisma migrate dev --name add-composite-indexes
```

**验证方法**：

```bash
cd backend && pnpm prisma migrate status
pnpm test:server
```

**完成标准**：
- [ ] Migration 文件生成成功
- [ ] 索引在数据库中创建成功
- [ ] 全量测试通过

---

### 任务 3.5：N+1 查询修复

| 属性 | 值 |
|------|-----|
| 风险等级 | 中低 |
| 对应问题 | D3 N+1 查询 |
| 影响文件 | `model/service.ts`、`accessory/service.ts` |
| 状态 | [x] 已完成 |

**问题描述**：
- `model/service.ts` 的 `generateModelName` 遍历配件数组逐个查询
- `accessory/service.ts` 的 `toResponse` 遍历 brands 逐个访问 `ab.brand`

**执行步骤**：

1. 修复 `model/service.ts` 的 `generateModelName`：

```typescript
// 修改前：遍历配件逐个查询
for (const item of accessories) {
  const accessory = await this.prisma.accessory.findUnique({ where: { id: item.accessoryId } })
  // ...
}

// 修改后：批量查询
const accessoryIds = accessories.map(item => item.accessoryId)
const accessoryList = await this.prisma.accessory.findMany({
  where: { id: { in: accessoryIds }, deleted: false }
})
const accessoryMap = new Map(accessoryList.map(a => [a.id, a]))
for (const item of accessories) {
  const accessory = accessoryMap.get(item.accessoryId)
  // ...
}
```

2. 修复 `accessory/service.ts` 的 `toResponse`：确保 repository 的 findAll 中 include 了 brands 关联

**需要修改的文件清单**：
- [ ] `backend/src/modules/model/service.ts`
- [ ] `backend/src/modules/accessory/service.ts`
- [ ] `backend/src/modules/accessory/repository.ts`（确认 include 配置）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] generateModelName 使用批量查询
- [ ] accessory toResponse 不产生 N+1
- [ ] 全量测试通过

---

### 任务 3.6：游标分页替换 OFFSET

| 属性 | 值 |
|------|-----|
| 风险等级 | 中 |
| 对应问题 | D1 OFFSET 分页性能 |
| 影响文件 | 9 个 repository.ts |
| 状态 | [x] 已完成 |

**问题描述**：
所有 9 个 Repository 使用 `skip: (pageNum-1)*pageSize`，大数据量时性能极差。

**执行步骤**：

1. 创建分页工具函数 `backend/src/lib/pagination.ts`：

```typescript
export interface CursorPaginationParams {
  pageNum: number
  pageSize: number
  lastId?: number
}

export interface CursorPaginationResult<T> {
  list: T[]
  total: number
  pageNum: number
  pageSize: number
  hasNext: boolean
}

// 小页码（前5页）使用 OFFSET，大页码切换游标
export function shouldUseCursor(pageNum: number, pageSize: number): boolean {
  return pageNum * pageSize > 1000
}
```

2. 修改 BaseRepository 的 findAll 方法（如果候选 1 已完成）或逐个修改 9 个 repository.ts

3. 保留 `pageNum` 参数兼容前端，内部按需切换

**需要修改的文件清单**：
- [ ] `backend/src/lib/pagination.ts`（新建）
- [ ] 9 个 repository.ts 的 findAll 方法（或 BaseRepository）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 验证：pageNum=1 结果与改造前一致；pageNum=100 时性能明显提升
```

**完成标准**：
- [ ] 大页码使用游标分页
- [ ] 小页码保留 OFFSET（兼容性）
- [ ] API 响应结构不变
- [ ] 全量测试通过

---

## 候选 1：项目分层重塑与循环依赖消除

> 风险等级：中
> 前置条件：候选 2 + 候选 3 全部完成且验证通过
> 执行顺序：按模块风险从低到高，逐模块迁移

---

### 任务 1.1：提取 BaseRepository + BaseService

| 属性 | 值 |
|------|-----|
| 风险等级 | 中 |
| 对应问题 | C3 重复代码 / A1 分层问题 |
| 影响文件 | `backend/src/lib/base-repository.ts`（新建）、`backend/src/lib/base-service.ts`（新建）、9 个模块 |
| 状态 | [ ] 未开始 |

**问题描述**：
9 个 Repository、8 个 Service 几乎同构，每个模块 ~250 行样板代码。

**执行步骤**：

1. 新建 `backend/src/lib/base-repository.ts`：

```typescript
import { PrismaClient, Prisma } from '@prisma/client'

export interface PaginatedResult<T> {
  list: T[]
  total: number
  pageNum: number
  pageSize: number
}

export abstract class BaseRepository<TEntity extends { id: number }> {
  constructor(protected prisma: PrismaClient) {}

  protected abstract get delegate(): any

  async findAll(params: {
    pageNum: number
    pageSize: number
    where?: Record<string, unknown>
    include?: Record<string, unknown>
    orderBy?: Record<string, 'asc' | 'desc'>
  }): Promise<PaginatedResult<TEntity>> {
    const where = { ...params.where, deleted: false }
    const skip = (params.pageNum - 1) * params.pageSize

    const [list, total] = await this.prisma.$transaction([
      this.delegate.findMany({ where, skip, take: params.pageSize,
        orderBy: params.orderBy || { createTime: 'desc' }, include: params.include }),
      this.delegate.count({ where })
    ])

    return { list, total, pageNum: params.pageNum, pageSize: params.pageSize }
  }

  async findById(id: number, include?: Record<string, unknown>): Promise<TEntity | null> {
    return this.delegate.findUnique({ where: { id, deleted: false }, include })
  }

  async create(data: any, include?: Record<string, unknown>): Promise<TEntity> {
    return this.delegate.create({ data, include })
  }

  async update(id: number, data: any, include?: Record<string, unknown>): Promise<TEntity | null> {
    try {
      return await this.delegate.update({ where: { id }, data, include })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return null
      throw error
    }
  }

  async remove(id: number): Promise<boolean> {
    try {
      await this.delegate.update({ where: { id }, data: { deleted: true } })
      return true
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return false
      throw error
    }
  }
}
```

2. 新建 `backend/src/lib/base-service.ts`：

```typescript
import { BaseRepository, PaginatedResult } from './base-repository'

export abstract class BaseService<TEntity extends { id: number }, TDTO> {
  constructor(protected repository: BaseRepository<TEntity>) {}

  abstract mapToDTO(entity: TEntity): TDTO

  async getList(params: {
    pageNum: number
    pageSize: number
    where?: Record<string, unknown>
    include?: Record<string, unknown>
  }): Promise<PaginatedResult<TDTO>> {
    const result = await this.repository.findAll(params)
    return { ...result, list: result.list.map(entity => this.mapToDTO(entity)) }
  }

  async getById(id: number, include?: Record<string, unknown>): Promise<TDTO | null> {
    const entity = await this.repository.findById(id, include)
    return entity ? this.mapToDTO(entity) : null
  }

  async create(data: any, include?: Record<string, unknown>): Promise<TDTO> {
    const entity = await this.repository.create(data, include)
    return this.mapToDTO(entity)
  }

  async update(id: number, data: any, include?: Record<string, unknown>): Promise<TDTO | null> {
    const entity = await this.repository.update(id, data, include)
    return entity ? this.mapToDTO(entity) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.repository.remove(id)
  }
}
```

3. 逐模块迁移（从 brand 开始，最简单）：

**迁移顺序（按风险从低到高）**：
- [ ] brand 模块（最简单，浅模块）
- [ ] role 模块（浅模块）
- [ ] accessory 模块（有关联表）
- [ ] model 模块（有关联表）
- [ ] user 模块（系统表，delFlag）
- [ ] failure 模块（有业务逻辑）
- [ ] maintenance 模块（有业务逻辑）
- [ ] stocktake 模块（有业务逻辑）
- [ ] device 模块（最复杂，最后迁移）

每个模块迁移后都要运行：`pnpm test:server`

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] BaseRepository 创建完成
- [ ] BaseService 创建完成
- [ ] 9 个模块都迁移到基类
- [ ] 全量测试通过
- [ ] API 响应与改造前完全一致

---

### 任务 1.2：CRUD 路由工厂

| 属性 | 值 |
|------|-----|
| 风险等级 | 中 |
| 对应问题 | C3 重复代码 |
| 影响文件 | `backend/src/lib/crud-routes.ts`（新建）、9 个 routes.ts |
| 状态 | [ ] 未开始 |

**执行步骤**：

1. 新建 `backend/src/lib/crud-routes.ts`：

```typescript
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { ZodTypeAny, z } from 'zod'
import { BaseService } from './base-service'

interface CrudRoutesOptions {
  entityName: string
  service: BaseService<any, any>
  schemas: {
    listQuery: ZodTypeAny
    create: ZodTypeAny
    update: ZodTypeAny
    idParam?: ZodTypeAny
  }
  prefix?: string
}

export async function registerCrudRoutes(app: FastifyInstance, options: CrudRoutesOptions) {
  const { entityName, service, schemas, prefix = '' } = options
  const idParamSchema = schemas.idParam || z.object({ id: z.coerce.number().int().positive() })

  // GET / - 列表
  app.get(`${prefix}/`, { schema: { querystring: schemas.listQuery } },
    async (request, reply) => {
      const result = await service.getList({
        pageNum: (request.query as any).pageNum || 1,
        pageSize: (request.query as any).pageSize || 10,
        where: request.query
      })
      return reply.ok(result)
    })

  // GET /:id - 详情
  app.get(`${prefix}/:id`, { schema: { params: idParamSchema } },
    async (request, reply) => {
      const { id } = request.params as any
      const entity = await service.getById(id)
      if (!entity) return reply.fail(404, `${entityName}不存在`)
      return reply.ok(entity)
    })

  // POST / - 创建
  app.post(`${prefix}/`, { schema: { body: schemas.create } },
    async (request, reply) => {
      const entity = await service.create(request.body)
      return reply.created(entity)
    })

  // PUT /:id - 更新
  app.put(`${prefix}/:id`, { schema: { params: idParamSchema, body: schemas.update } },
    async (request, reply) => {
      const { id } = request.params as any
      const entity = await service.update(id, request.body)
      if (!entity) return reply.fail(404, `${entityName}不存在`)
      return reply.ok(entity)
    })

  // DELETE /:id - 删除
  app.delete(`${prefix}/:id`, { schema: { params: idParamSchema } },
    async (request, reply) => {
      const { id } = request.params as any
      const success = await service.remove(id)
      if (!success) return reply.fail(404, `${entityName}不存在`)
      return reply.ok(null)
    })
}
```

2. 逐模块替换为使用 registerCrudRoutes（迁移顺序同 1.1）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] registerCrudRoutes 工具函数创建完成
- [ ] 9 个模块的标准 CRUD 路由都使用工厂函数
- [ ] 非标路由（allocate/upgrade/scan 等）保留在各自 routes.ts
- [ ] 全量测试通过

---

### 任务 1.3：跨模块接口化（消除 prisma 直连）

| 属性 | 值 |
|------|-----|
| 风险等级 | 中 |
| 对应问题 | A1 循环依赖 |
| 影响文件 | failure、maintenance、stocktake、device、model 模块 |
| 状态 | [ ] 未开始 |

**问题描述**：
以下模块直接操作 prisma.device/model/accessory，破坏了模块边界：

| 模块 | 方法 | 直连操作 |
|------|------|---------|
| failure/repository.ts | updateDeviceStatus | prisma.device.update |
| failure/repository.ts | findDeviceById | prisma.device.findUnique |
| maintenance/repository.ts | updateDeviceStatus | prisma.device.update |
| stocktake/repository.ts | findDevicesByDept | prisma.device.findMany |
| stocktake/repository.ts | findDeviceByNo | prisma.device.findUnique |
| device/repository.ts | findModelById | prisma.model.findUnique |
| model/repository.ts | findAccessoryById | prisma.accessory.findUnique |

**执行步骤**：

1. 在 device/repository.ts 中添加公开方法：

```typescript
async updateStatus(id: number, status: string): Promise<void> {
  await this.prisma.device.update({ where: { id }, data: { assetsStatus: status } })
}

async findByDeviceNo(deviceNo: string): Promise<Device | null> {
  return this.prisma.device.findUnique({ where: { deviceNo, deleted: false } })
}

async findByDept(deptId: number): Promise<Device[]> {
  return this.prisma.device.findMany({ where: { deptId, deleted: false } })
}
```

2. 修改 failure/maintenance/stocktake 模块：注入 DeviceRepository，调用其方法
3. 修改 device 模块：注入 ModelRepository
4. 修改 model 模块：注入 AccessoryRepository

**重要**：依赖关系为 Device → Model → Accessory（有向无环图，无循环依赖）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# grep 验证：确认除 device 模块外，其他模块不再有 prisma.device
```

**完成标准**：
- [ ] failure 模块通过 DeviceRepository 访问设备数据
- [ ] maintenance 模块通过 DeviceRepository 访问设备数据
- [ ] stocktake 模块通过 DeviceRepository 访问设备数据
- [ ] device 模块通过 ModelRepository 访问型号数据
- [ ] model 模块通过 AccessoryRepository 访问配件数据
- [ ] 模块间无循环依赖
- [ ] 全量测试通过

---

### 任务 1.4：移除剩余 `prisma as any`（类型安全全覆盖）

| 属性 | 值 |
|------|-----|
| 风险等级 | 中 |
| 对应问题 | 80 处 prisma as any |
| 影响文件 | 9 个 repository.ts、9 个 service.ts |
| 状态 | [ ] 未开始 |

**问题描述**：
总计 80 处 `prisma as any` 跨 16 文件，隐藏了所有字段名错误。`user/repository.ts` 全程用类型安全访问（0 处 cast），证明其他模块的 cast 是不必要的。

**执行步骤**：

1. 逐个模块移除 `prisma as any`，使用正确的 PrismaClient 类型
2. 修复 TypeScript 暴露的所有类型错误
3. 如果 BaseRepository 已完成，则大部分 `as any` 已通过基类消除

**迁移顺序同 1.1**：brand → role → accessory → model → user → failure → maintenance → stocktake → device

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
# grep 验证：确认 prisma as any 数量为 0
pnpm test:server
```

**完成标准**：
- [ ] 0 处 `prisma as any`
- [ ] 无 TypeScript 类型错误
- [ ] 全量测试通过

---

## 候选 4：公共重复逻辑统一抽离

> 风险等级：中
> 前置条件：候选 1（分层重塑）完成
> 说明：部分工作在候选 1 的 BaseService 中已开始

---

### 任务 4.1：toResponse 泛型化

| 属性 | 值 |
|------|-----|
| 风险等级 | 中低 |
| 对应问题 | C3 toResponse 重复 |
| 影响文件 | 8 个 service.ts |
| 状态 | [ ] 未开始 |

**问题描述**：
8 个 Service 各有 `private toResponse(entity: any)` 方法，做字段平铺拷贝，无业务规则。

**执行步骤**：

1. 在 BaseService 中定义 `abstract mapToDTO(entity: TEntity): TDTO` 接口（候选 1 已完成）
2. 各模块的 `toResponse` 改为 `mapToDTO` 实现
3. 删除各模块的 `private toResponse` 方法
4. BaseService 的 getList/getById/create/update 自动调用 mapToDTO

**需要修改的文件清单**：
- [ ] `backend/src/modules/brand/service.ts`
- [ ] `backend/src/modules/role/service.ts`
- [ ] `backend/src/modules/accessory/service.ts`
- [ ] `backend/src/modules/model/service.ts`
- [ ] `backend/src/modules/user/service.ts`
- [ ] `backend/src/modules/failure/service.ts`
- [ ] `backend/src/modules/maintenance/service.ts`
- [ ] `backend/src/modules/stocktake/service.ts`
- [ ] `backend/src/modules/device/service.ts`

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] 8 个 Service 使用 BaseService 的 mapToDTO
- [ ] 0 处 `private toResponse`
- [ ] 全量测试通过

---

### 任务 4.2：shared 枚举引用替换字符串字面量

| 属性 | 值 |
|------|-----|
| 风险等级 | 低 |
| 对应问题 | 枚举未引用 |
| 影响文件 | device、failure、maintenance、stocktake 模块 |
| 状态 | [ ] 未开始 |

**问题描述**：
`shared/src/enums/` 定义了 9 个枚举文件（DeviceStatus、FaultStatus、RepairStatus 等），但后端代码全部用字符串字面量（如 `'in_stock'`、`'using'`），0 处引用枚举。

**执行步骤**：

1. 替换设备状态字符串字面量：

```typescript
// 修改前
assetStatus: 'in_stock'
assetStatus: 'using'
assetStatus: 'maintenance'

// 修改后
import { DeviceStatus } from '@ciyo/shared'
assetStatus: DeviceStatus.IN_STOCK
assetStatus: DeviceStatus.USING
assetStatus: DeviceStatus.REPAIRING
```

2. 替换故障状态字符串字面量：

```typescript
import { FaultStatus } from '@ciyo/shared'
status: FaultStatus.REPORTED
status: FaultStatus.PROCESSING
status: FaultStatus.RESOLVED
```

3. 替换维修状态字符串字面量：

```typescript
import { RepairStatus } from '@ciyo/shared'
status: RepairStatus.PENDING
status: RepairStatus.IN_PROGRESS
status: RepairStatus.COMPLETED
```

**shared 枚举清单（已有文件）**：
- [ ] `shared/src/enums/device-status.ts` — DeviceStatus
- [ ] `shared/src/enums/fault.ts` — FaultStatus, FaultType
- [ ] `shared/src/enums/repair-status.ts` — RepairStatus
- [ ] `shared/src/enums/allocation-status.ts` — AllocationStatus
- [ ] `shared/src/enums/apply.ts` — ApplyType, ApplyStatus
- [ ] `shared/src/enums/inventory.ts` — InventoryStatus, InventoryResult
- [ ] `shared/src/enums/asset.ts` — AssetType
- [ ] `shared/src/enums/user-status.ts` — UserStatus
- [ ] `shared/src/enums/operation-type.ts` — OperationType

**需要修改的后端文件**：
- [ ] `backend/src/modules/device/service.ts`
- [ ] `backend/src/modules/device/repository.ts`
- [ ] `backend/src/modules/failure/service.ts`
- [ ] `backend/src/modules/failure/repository.ts`
- [ ] `backend/src/modules/maintenance/service.ts`
- [ ] `backend/src/modules/maintenance/repository.ts`
- [ ] `backend/src/modules/stocktake/service.ts`
- [ ] `backend/src/modules/stocktake/repository.ts`

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# grep 验证：确认不再有 'in_stock' 'using' 等字符串字面量
```

**完成标准**：
- [ ] 所有状态字符串替换为枚举引用
- [ ] 0 处状态相关的字符串字面量
- [ ] 全量测试通过

---

### 任务 4.3：通用工具清单整理

| 属性 | 值 |
|------|-----|
| 风险等级 | 低 |
| 对应问题 | 缺少统一工具封装 |
| 影响文件 | `backend/src/lib/utils.ts`（新建） |
| 状态 | [ ] 未开始 |

**执行步骤**：

1. 新建 `backend/src/lib/utils.ts`，整理通用工具函数：

```typescript
// 解析 ID 参数
export function parseId(value: string | number): number {
  const id = typeof value === 'string' ? parseInt(value, 10) : value
  if (isNaN(id) || id <= 0) throw new Error('Invalid ID')
  return id
}

// 格式化日期
export function formatDate(date: Date | string): string {
  return new Date(date).toISOString().split('T')[0]
}

// 序列化（去除 BigInt 等不可序列化类型）
export function serialize(data: unknown): unknown {
  return JSON.parse(JSON.stringify(data, (_, value) =>
    typeof value === 'bigint' ? value.toString() : value
  ))
}
```

2. 确认已有的工具文件：
   - `backend/src/lib/prisma.ts` — Prisma 单例（已有）
   - `backend/src/lib/errors.ts` — BusinessError（已有）
   - `backend/src/lib/transaction.ts` — withTransaction（候选 2 已创建）
   - `backend/src/lib/soft-delete.ts` — withSoftDelete（候选 3 已创建）
   - `backend/src/lib/pagination.ts` — 游标分页（候选 3 已创建）

3. 删除各模块中重复的工具函数，统一引用 `lib/utils.ts`

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] `backend/src/lib/utils.ts` 创建完成
- [ ] 各模块不再有重复的工具函数
- [ ] 全量测试通过

---

## 候选 6：shared 包契约统一与枚举落地

> 风险等级：零 ~ 低
> 前置条件：无（可与其他候选并行）
> 说明：任务 6.1 应在所有候选之前执行

---

### 任务 6.1：修复 shared/src/index.ts broken import

| 属性 | 值 |
|------|-----|
| 风险等级 | 零风险 |
| 对应问题 | shared 包构建失败 |
| 影响文件 | `shared/src/index.ts` |
| 状态 | [x] 已完成 |

**问题描述**：
`shared/src/index.ts` 第 6 行引用了不存在的 `./schemas/device.js`，导致 shared 包构建失败。

**执行步骤**：

1. 读取 `shared/src/index.ts`，确认 broken import 位置
2. 删除第 6 行 `export * from './schemas/device.js'`
3. 确认 `shared/src/schemas/` 目录下实际存在的文件（只有 `auth.ts` 和 `page.ts`）
4. 只导出实际存在的文件

**验证方法**：

```bash
cd shared && pnpm build
cd .. && pnpm test:server
```

**完成标准**：
- [ ] shared 包构建成功无错误
- [ ] 全量测试通过
- [ ] 无 TypeScript 类型错误

---

### 任务 6.2：登录 schema 去重

| 属性 | 值 |
|------|-----|
| 风险等级 | 低 |
| 对应问题 | schema 重复定义 |
| 影响文件 | `backend/src/modules/auth/schema.ts` |
| 状态 | [ ] 未开始 |

**问题描述**：
- `shared/src/schemas/auth.ts` 定义了 `loginRequestSchema`（带中文错误消息）
- `backend/src/modules/auth/schema.ts` 定义了 `loginSchema`（无错误消息）
- 两者结构相同但约束略有差异

**执行步骤**：

1. 修改 `backend/src/modules/auth/schema.ts`，引用 shared 的 schema：

```typescript
// 修改前
export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
})

// 修改后
export { loginRequestSchema as loginSchema } from '@ciyo/shared'
```

2. 确认 `backend/src/modules/auth/routes.ts` 中引用的 schema 名不变

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
```

**完成标准**：
- [ ] backend 不再重复定义 login schema
- [ ] 引用 shared 的 `loginRequestSchema`
- [ ] 全量测试通过

---

### 任务 6.3：补充 shared 缺失的业务 schema

| 属性 | 值 |
|------|-----|
| 风险等级 | 低 |
| 对应问题 | 前后端校验规则不共享 |
| 影响文件 | `shared/src/schemas/device.ts`（新建）、`shared/src/index.ts` |
| 状态 | [ ] 未开始 |

**问题描述**：
`shared/src/index.ts` 原本引用了 `./schemas/device.js` 但文件不存在。应创建该文件或更新导出。

**执行步骤**：

1. 确认前端是否需要共享的 device schema（如果前端也做表单校验）
2. 如果需要，创建 `shared/src/schemas/device.ts`，包含设备创建/更新的共享 schema
3. 如果前端不做表单校验，则仅修复 `shared/src/index.ts` 不再导出不存在的文件（已在 6.1 完成）

**验证方法**：

```bash
cd shared && pnpm build
cd .. && pnpm test:server
```

**完成标准**：
- [ ] shared 包导出与实际文件一致
- [ ] 全量测试通过

---

## 业务逻辑修复（高风险，单独隔离）

> 风险等级：高
> 前置条件：候选 1 + 2 + 3 + 4 + 6 全部完成且验证通过
> 执行顺序：每个任务单独开分支，验证通过后再合并

---

### 任务 业务-1：写操作事务包裹

| 属性 | 值 |
|------|-----|
| 风险等级 | 高 |
| 对应问题 | S1/S2/S3 事务缺失 |
| 影响文件 | device/service.ts、failure/service.ts、maintenance/service.ts |
| 状态 | [ ] 未开始 |

**需要添加事务的操作**：

| 模块 | 方法 | 操作内容 |
|------|------|---------|
| device | upgrade | 配件变更 + 升级记录 |
| failure | create | 故障记录 + 设备状态变更 |
| failure | resolve | 故障状态更新 + 设备状态恢复 |
| maintenance | complete | 维修完成 + 设备状态恢复 |
| stocktake | scan | 盘点项更新（如果有状态变更） |

**执行步骤**：

1. 使用候选 2 创建的 `withTransaction` 工具函数
2. 逐个修复业务方法：

```typescript
// 以 failure/service.ts 的 create 为例
async create(data: CreateFailureDTO, userId: number) {
  const result = await withTransaction(async (tx) => {
    const failure = await tx.fault.create({
      data: { ...data, reporterId: userId, status: FaultStatus.REPORTED }
    })
    await tx.device.update({
      where: { id: data.deviceId },
      data: { assetsStatus: DeviceStatus.REPAIRING }
    })
    return failure
  })
  return this.mapToDTO(result)
}
```

**需要修复的方法清单**：
- [ ] `device/service.ts` - upgrade 方法
- [ ] `failure/service.ts` - create 方法
- [ ] `failure/service.ts` - resolve 方法
- [ ] `maintenance/service.ts` - complete 方法
- [ ] `stocktake/service.ts` - scan 方法（如果有写操作）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 手动验证事务回滚：模拟中间步骤失败，确认数据回滚
```

**完成标准**：
- [ ] 所有多步写操作都包裹在事务中
- [ ] 部分失败时数据正确回滚
- [ ] 全量测试通过

---

### 任务 业务-2：设备状态流转修复

| 属性 | 值 |
|------|-----|
| 风险等级 | 高 |
| 对应问题 | B5/B6/B7 状态流转错误 |
| 影响文件 | failure/service.ts、maintenance/service.ts |
| 状态 | [ ] 未开始 |

**问题描述**：
- domain.md 定义设备状态：`in_stock/using/scrapped/repairing`
- 当前代码使用 `maintenance` 而非 `repairing`
- 故障修复/维修完成后一律设为 `using`，未考虑原状态可能是 `in_stock`

**执行步骤**：

1. 统一状态值：所有 `'maintenance'` 改为 `DeviceStatus.REPAIRING`
2. 修复状态恢复逻辑：
   - 故障上报时记录设备原状态
   - 故障修复/维修完成后恢复到原状态，而非一律 `using`

```typescript
// failure/create - 记录原状态
async create(data: CreateFailureDTO, userId: number) {
  const device = await this.deviceRepository.findById(data.deviceId)
  const originalStatus = device.assetsStatus // 记录原状态

  const result = await withTransaction(async (tx) => {
    const failure = await tx.fault.create({
      data: { ...data, reporterId: userId, status: FaultStatus.REPORTED,
              originalStatus } // 存储原状态
    })
    await tx.device.update({
      where: { id: data.deviceId },
      data: { assetsStatus: DeviceStatus.REPAIRING }
    })
    return failure
  })
  return this.mapToDTO(result)
}

// failure/resolve - 恢复原状态
async resolve(id: number, userId: number) {
  const failure = await this.failureRepository.findById(id)
  const result = await withTransaction(async (tx) => {
    const updated = await tx.fault.update({
      where: { id },
      data: { status: FaultStatus.RESOLVED, resolverId: userId }
    })
    await tx.device.update({
      where: { id: failure.deviceId },
      data: { assetsStatus: failure.originalStatus } // 恢复原状态
    })
    return updated
  })
  return this.mapToDTO(result)
}
```

**需要修改的文件清单**：
- [ ] `backend/src/modules/failure/service.ts` - create 方法（状态设置）
- [ ] `backend/src/modules/failure/service.ts` - resolve 方法（状态恢复）
- [ ] `backend/src/modules/maintenance/service.ts` - complete 方法（状态恢复）
- [ ] `backend/prisma/schema.prisma` - Fault 表添加 originalStatus 字段（如果不已有）

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 手动验证：
# - in_stock 状态的设备报故障后变为 repairing
# - 修复后恢复为 in_stock（而非 using）
# - using 状态的设备报故障后变为 repairing
# - 修复后恢复为 using
```

**完成标准**：
- [ ] 设备状态使用 `repairing` 而非 `maintenance`
- [ ] 故障/维修后恢复到设备原状态
- [ ] 使用 DeviceStatus 枚举替代字符串字面量
- [ ] 状态流转符合 domain.md 定义
- [ ] 全量测试通过

---

### 任务 业务-3：数据权限隔离

| 属性 | 值 |
|------|-----|
| 风险等级 | 高 |
| 对应问题 | B1 数据权限缺失 |
| 影响文件 | plugins/auth.ts、所有模块的 repository.ts |
| 状态 | [ ] 未开始 |

**问题描述**：
domain.md 第7.10节和 CONTEXT.md 第8.3节要求"A部门管理员只能看A部门设备"，但当前仅做 JWT 验证，无数据范围校验。

**执行步骤**：

1. 在 auth 插件中解析数据权限：从 JWT token 中提取 `dataScope` 和 `deptId`

2. 创建数据权限工具函数 `backend/src/lib/data-scope.ts`：

```typescript
export function getDataScopeWhere(
  userDataScope: string,
  userDeptId: number,
  deptIdField: string = 'deptId'
): Record<string, unknown> {
  switch (userDataScope) {
    case 'all': return {} // 全部数据权限
    case 'dept': return { [deptIdField]: userDeptId } // 本部门
    case 'dept_and_child': return { [deptIdField]: userDeptId } // 本部门及以下（需部门树）
    case 'self': return { createBy: userDeptId } // 仅本人
    default: return { [deptIdField]: userDeptId }
  }
}
```

3. 在各模块的 list 查询中应用数据权限：
   - device 模块：按 deptId 过滤
   - accessory 模块：按 deptId 过滤（如果有）
   - failure 模块：通过 device 关联部门过滤
   - maintenance 模块：通过 device 关联部门过滤
   - stocktake 模块：按 deptId 过滤
   - user 模块：按 deptId 过滤

**需要修改的模块**：
- [ ] `backend/src/plugins/auth.ts`（JWT 解析）
- [ ] `backend/src/lib/data-scope.ts`（新建）
- [ ] device 模块
- [ ] accessory 模块
- [ ] failure 模块
- [ ] maintenance 模块
- [ ] stocktake 模块
- [ ] user 模块

**验证方法**：

```bash
cd backend && pnpm tsc --noEmit
pnpm test:server
# 手动验证：
# - A部门用户登录，只能看到A部门的设备
# - 管理员登录，可以看到所有设备
```

**完成标准**：
- [ ] JWT token 中包含 dataScope 和 deptId
- [ ] 各模块 list 查询根据数据权限过滤
- [ ] 管理员可以查看全部数据
- [ ] 普通用户只能查看本部门数据
- [ ] 全量测试通过

---

## 附录 A：通用工具类清单

改造完成后，`backend/src/lib/` 目录结构：

```
lib/
├── prisma.ts              # Prisma 单例（已有）
├── errors.ts              # BusinessError（已有）
├── transaction.ts         # withTransaction(fn) — 候选 2
├── logger.ts              # structuredLog() — 候选 2
├── soft-delete.ts         # withSoftDelete(where) — 候选 3
├── pagination.ts          # 游标分页 — 候选 3
├── data-scope.ts          # getDataScopeWhere() — 业务-3
├── base-repository.ts     # BaseRepository<T> — 候选 1
├── base-service.ts        # BaseService<T, DTO> — 候选 1
├── crud-routes.ts         # registerCrudRoutes() — 候选 1
└── utils.ts               # parseId, formatDate, serialize — 候选 4
```

`shared/src/` 目录结构：

```
shared/src/
├── schemas/
│   ├── page.ts            # pageQuerySchema（已有，候选 2 引用）
│   └── auth.ts            # loginRequestSchema（已有，候选 6 引用）
└── enums/
    ├── device-status.ts   # DeviceStatus（已有，候选 4 引用）
    ├── fault.ts           # FaultStatus, FaultType（已有）
    ├── repair-status.ts   # RepairStatus（已有）
    ├── allocation-status.ts
    ├── apply.ts
    ├── inventory.ts
    ├── asset.ts
    ├── user-status.ts
    └── operation-type.ts
```

---

## 附录 B：问题与任务对照表

| 问题编号 | 问题描述 | 对应任务 |
|---------|---------|---------|
| B1 | 数据权限缺失 | 业务-3 |
| B2 | 设备分配无记录 | 待实现（新模块） |
| B3 | 配件升级库存未扣减 | 待实现（device.upgrade 增强） |
| B4 | 物理删除 | 3.2 + 3.3 |
| B5 | 设备状态 maintenance → repairing | 业务-2 |
| B6/B7 | 修复后一律恢复 using | 业务-2 |
| B8 | 审计字段缺失 | 待实现（操作日志模块） |
| B10 | JWT payload 字段名不一致 | 2.1 |
| C1 | 参数校验不一致 | 2.3 |
| C2 | scrap 接口缺少校验 | 待补充 |
| C3 | toResponse 重复 | 1.1 + 4.1 |
| C4 | generateModelName N+1 | 3.5 |
| C5 | prisma as any 类型断言 | 1.4 |
| C6 | brands 映射不一致 | 3.5 |
| D1 | OFFSET 分页 | 3.6 |
| D2 | 逻辑删除未过滤 | 3.2 |
| D3 | N+1 查询 | 3.5 |
| D4/D5/D6 | 缺少索引 | 3.4 |
| S1/S2/S3 | 事务缺失 | 2.4 + 业务-1 |
| S4 | JWT 密钥硬编码 | 待配置 |
| S5 | 错误日志泄露 | 2.5 |
| S6 | 竞态条件 | 3.3（P2025 捕获） |
| SE1 | 防暴力破解 | 待实现 |
| SE2 | JWT 无过期 | 待配置 |
| SE3 | 库存校验缺失 | 待实现 |
| SE4 | 禁用用户登录提示 | 待修复 |
| A1/A2/A3 | 缺少核心模块 | 待实现（新模块） |
| A4/A5 | 缺少分类和操作日志模块 | 待实现 |
| A6 | 认证授权耦合 | 业务-3 |
| A7 | Service 在路由层实例化 | 1.2 |
| A8 | shared 枚举未导出 | 6.1 + 4.2 |
| M1 | 缺少测试 | 待补充 |
| M2 | 类型定义不一致 | 2.1 |
| M4 | 前端缺少完整页面 | 待实现 |
| M5 | 前端API封装不完整 | 待实现 |

---

## 附录 C：执行顺序总览

```
Phase 1（零~低风险）
├── 6.1 修复 shared broken import
├── 2.1 Fastify 类型扩展
├── 2.2 Prisma 错误码映射
├── 2.3 统一分页 schema
├── 2.4 事务工具函数
└── 2.5 结构化日志

Phase 2（中低~中风险）
├── 3.1 修复 Prisma 字段名错误
├── 3.2 添加软删除过滤
├── 3.3 硬删除改软删除
├── 3.4 添加复合索引
├── 3.5 N+1 查询修复
└── 3.6 游标分页替换 OFFSET

Phase 3（中风险，逐模块迁移）
├── 1.1 提取 BaseRepository + BaseService
├── 1.2 CRUD 路由工厂
├── 1.3 跨模块接口化
├── 1.4 移除剩余 prisma as any
├── 4.1 toResponse 泛型化
├── 4.2 shared 枚举引用
├── 4.3 通用工具清单
├── 6.2 登录 schema 去重
└── 6.3 补充 shared 业务 schema

Phase 4（高风险，单独隔离）
├── 业务-1 写操作事务包裹
├── 业务-2 设备状态流转修复
└── 业务-3 数据权限隔离
```

---

**文档版本**：v2.0
**最后更新**：2026-07-09
**变更说明**：v2.0 按 6 个候选方案重新组织，包含 24 个任务，覆盖全量问题
