# CIYO IT资产管理系统 — 领域文档 (Domain.md)

> **定位**：本文档是项目唯一的领域知识标准。后续所有诊断、重构、优化操作必须严格以本文档为唯一标准。代码与文档冲突时，**以文档为准**。禁止私自修改业务逻辑、表结构、接口出入参。

> **⚠️ 技术栈迁移说明（v2 重写）**：自 2026-07-09 起，项目从 **Spring Boot + MyBatis-Plus + Vue3** 重写为 **Fastify + Prisma + TypeScript 单体仓库（pnpm）**。数据库表结构（第6章）、业务约束（第7章）、错误码（第4章）、统一返回格式（第3章）、重构铁律（第10章）**保持不变**，仍为权威契约。技术栈（第1章）、分层规范（第2章）、校验规则（第5章）已更新为新栈实现。

- **最后更新**：2026-07-09
- **技术栈版本**：v2（Fastify + Prisma + TypeScript 重写）
- **适用分支**：当前重构分支

---

## 1. 技术栈

### 后端（v2 重写）

| 类别 | 技术 | 版本 |
|------|------|------|
| 运行时 | Node.js | 22.x |
| 语言 | TypeScript | 5.7 |
| Web 框架 | Fastify | 5.x |
| ORM | Prisma | 5.22 |
| 数据库 | MySQL | 8.x |
| 鉴权 | @fastify/jwt + bcryptjs | 9.x / 2.4 |
| 参数校验 | Zod（前后端共享 schema） | 3.23 |
| 跨域 | @fastify/cors | 10.x |
| 实时通信 | @fastify/websocket | 11.x |
| 任务队列 | Bull + ioredis | 4.x / 5.x |
| 类型提供 | fastify-type-provider-zod | 3.x |
| 测试 | Vitest + Supertest | 2.x / 7.x |
| 单体仓库 | pnpm workspaces | 9.x |

### 前端（v2 规划中）

| 类别 | 技术 |
|------|------|
| 包名 | `@ciyo/web`（pnpm workspace 成员，尚未创建） |
| 框架 | 待定（React / Vue3 二选一，沿用统一返回 `Result<T>` 契约） |
| 接口契约 | 复用 `@ciyo/shared` 的 Zod schema 与枚举，保持 `Result<T>{code,msg,data}` |

> 旧前端 `itasset-front`（Vue3 + Element Plus + Axios）已随本次重写清空；新前端将基于 `@ciyo/web` 重建，接口契约保持一致。

### 基础设施

| 类别 | 技术 |
|------|------|
| 容器化 | Docker + Docker Compose |
| 反向代理 | Nginx |
| 数据库字符集 | InnoDB / utf8mb4 |

---

## 2. 模块分层规范

### 2.1 pnpm 单体仓库结构（v2）

```
ciyo-itasset/v2 (pnpm workspace 根, packageManager=pnpm@9)
├── packages/
│   ├── server/        — @ciyo/server：Fastify 5 + Prisma 5 后端（src/ 下按业务模块划分）
│   ├── shared/        — @ciyo/shared：Zod schemas + 业务枚举（前后端共享校验与契约）
│   └── web/           — @ciyo/web：前端（规划中，尚未创建）
```

**依赖关系**：
```
@ciyo/shared  ← 被 @ciyo/server 与 @ciyo/web 共同依赖（类型/校验单一来源）
@ciyo/server  ← 独立后端服务（不直接依赖 web）
@ciyo/web     ← 规划中，复用 shared 的 schema 与枚举
```

**server 内部业务模块目录**（`packages/server/src/modules/<domain>/`）：
```
src/
├── app.ts              — Fastify 应用构建器（注册插件 + 模块）
├── index.ts            — 进程入口（buildApp + listen）
├── lib/                — prisma.ts(客户端单例) / errors.ts(BusinessError)
├── plugins/            — result.ts(统一返回) / error-handler.ts / auth.ts(JWT)
└── modules/
    ├── auth/           — 认证（login/me/logout）
    ├── device/         — 设备（page/detail/add/edit/delete，其余模块的样板）
    └── <domain>/       — 后续按相同模式新增（accessories/categories/models/...）
```

### 2.2 业务模块分层规范（v2）

每个业务模块（`src/modules/<domain>/`）遵循：**路由(route) → 校验(Zod) → 服务(service) → Prisma**。

```
src/modules/<domain>/
└── index.ts           — register<Domain>Module(app)：用 app.get/post/put/delete 注册路由
                          （统一前缀 /api，认证由全局 preHandler 钩子负责）
```

- **路由层**：在 `index.ts` 中直接注册，调用 `@ciyo/shared` 的 Zod schema 做参数校验（`schema.parse(request.body/query)`）
- **服务层**：业务逻辑写在模块内（可抽 `service.ts`），通过 `prisma.<model>` 访问数据
- **数据层**：Prisma Client（`lib/prisma.ts` 单例），表结构见第6章
- **契约层**：请求/响应结构、枚举统一放 `@ciyo/shared`，前后端共享
- **统一返回**：所有响应经 `reply.ok / reply.page / reply.fail`（见第3章），BigInt 自动序列化为字符串

### 2.3 数据模型约定（v2 / Prisma）

- 所有表用 Prisma `model` 定义，字段用 camelCase，通过 `@map("snake_case")` 映射到数据库列名，`@@map("table_name")` 映射表名
- **主键**：`id BigInt @id @default(autoincrement())`（对应原 bigint，对应 `Long`）
- **审计字段**：`createTime`(`@default(now())`)、`updateTime`、`createBy`/`updateBy`(`BigInt`)，由业务代码在写操作时显式写入
- **逻辑删除**：系统表 `delFlag String @default("0") @db.Char(1)`；ITAM 业务表 `deleted Boolean @default(false)`
- **ID 精度**：所有 `BigInt` 类型在响应时由 `result.ts` 的 `serialize()` 统一转为字符串（对应原 `Long → String` 精度保护）
- **枚举**：业务状态/类型集中放 `@ciyo/shared/src/enums/`，以 `const` 对象 + `as const` 定义，并附中文标签映射

### 2.4 路由标准模式（v2 / Fastify）

```ts
// src/modules/device/index.ts
export async function registerDeviceModule(app: FastifyInstance) {
  // 分页查询 → GET /api/device/page
  app.get('/device/page', async (request, reply) => {
    const q = devicePageSchema.parse(request.query)      // Zod 校验
    const where = { deleted: false /* ... */ }
    const [records, total] = await prisma.$transaction([
      prisma.device.findMany({ where, skip: (q.pageNum-1)*q.pageSize, take: q.pageSize }),
      prisma.device.count({ where })
    ])
    return reply.page(records, total, q.pageSize, q.pageNum)  // 统一分页返回
  })

  // 详情 → GET /api/device/:id
  app.get('/device/:id', async (request, reply) => { /* ... */ })

  // 新增 → POST /api/device
  app.post('/device', async (request, reply) => {
    const data = deviceCreateSchema.parse(request.body)   // Zod 校验
    /* 业务校验 + prisma.device.create */
    return reply.ok(created)
  })

  // 修改 → PUT /api/device
  app.put('/device', async (request, reply) => { /* ... */ })

  // 删除（逻辑删除） → DELETE /api/device/:id
  app.delete('/device/:id', async (request, reply) => { /* ... */ })
}
```

**关键约定**：
- 所有业务路由统一前缀 `/api`（在 `app.ts` 中 `register(registerModules, { prefix: '/api' })`）
- 参数校验使用 `@ciyo/shared` 的 Zod schema（`schema.parse`），校验失败自动返回 `code=400`
- 认证由全局 `preHandler` 钩子完成（`plugins/auth.ts`），公开路径（`/health`、`/api/auth/login`、`/api/auth/register`）除外
- 响应一律经 `reply.ok / reply.page / reply.fail`，禁止直接 `reply.send` 裸对象
- 写操作需写入 `createBy`/`updateBy`（取 `request.user.id`）

### 2.5 配置约定（v2）

- 所有业务路由统一前缀 `/api`（见 2.4）
- 统一返回 `result.ts`：`BigInt → String` 序列化（前端精度保护）、`DateTime` 原样输出（ISO 字符串）
- Prisma：逻辑删除由业务代码显式置 `deleted=true` / `delFlag='2'`（无全局过滤器，需在 where 中显式过滤）
- 环境变量：`.env`（`DATABASE_URL` / `JWT_SECRET` / `REDIS_URL` / `PORT` 等），参考 `.env.example`
- 跨域：`@fastify/cors`（`origin: true, credentials: true`）
- 错误码映射：见第4章，由 `error-handler.ts` 统一包装为 `Result<T>`

---

## 3. 统一返回格式

### 3.1 Result\<T\>

**类路径**：`com.ciyocloud.common.util.Result<T>`

```json
{
  "code": 200,          // int — 状态码
  "msg": null,          // String — 消息（可为 null）
  "data": {}            // T — 数据负载
}
```

### 3.2 构造方法

| 方法 | 用途 |
|------|------|
| `Result.success()` | 成功，无数据 |
| `Result.success(T data)` | 成功，带数据 |
| `Result.success(T data, String msg)` | 成功，带数据和消息 |
| `Result.successMsg(String msg)` | 成功，仅消息 |
| `Result.isSuccess(boolean flag)` | 根据布尔值返回成功/失败 |
| `Result.failed()` | 失败，code=500 |
| `Result.failed(String msg)` | 失败，code=500，带消息 |
| `Result.failed(int code, String msg)` | 失败，自定义 code 和消息 |
| `Result.failed(String msg, T data)` | 失败，带消息和数据 |

### 3.3 分页返回

```json
{
  "code": 200,
  "data": {
    "records": [...],    // List<T> — 当前页数据
    "total": 100,        // long — 总记录数
    "size": 10,          // long — 每页大小
    "current": 1         // long — 当前页码
  }
}
```

**分页请求参数** (Query String)：
- `pageNum` (int) / `pageSize` (int) — 标准参数名
- `PageRequest.toMpPage()` 转换为 MyBatis-Plus `Page<T>` 对象

---

## 4. 错误码体系

**类路径**：`com.ciyocloud.common.constant.ResponseCodeConstants`

| 状态码 | 常量名 | 说明 | 前端行为 |
|--------|--------|------|---------|
| **200** | `SUCCESS` | 请求成功 | 正常处理 |
| **401** | `UNAUTHORIZED` | 未登录/token 过期 | 跳转登录页 |
| **403** | `FORBIDDEN` | 权限不足 | 提示无权限 |
| **404** | `NOT_FOUND` | 资源不存在 | 404 页面 |
| **405** | `SIGN_FAIL_CODE` | 非法签名/非法访问 | 提示"非法访问，请检查请求信息" |
| **416** | `NEED_VERIFICATION` | 需要验证码验证 | 弹出验证码 |
| **500** | `FAIL` | 系统异常/业务失败 | 统一 toast 提示错误消息 |
| **510** | `SPECIAL_FAIL` | 特殊失败（业务异常） | **前端不拦截**，页面自行处理 |

**关键区分**：
- `500` → 前端统一拦截，弹出 toast
- `510` → 前端不拦截，由各页面自行通过 `isSuccess()` 判断处理

---

## 5. 校验规则

### 5.1 校验框架（v2）

使用 **Zod**（schema 定义在 `@ciyo/shared`，前后端共享）。请求参数在路由层用 `schema.parse()` 校验，校验失败由 `error-handler.ts` 捕获 `ZodError` 并统一返回 `code=400`。

### 5.2 校验位置

- **请求体**：`schema.parse(request.body)`（如 `deviceCreateSchema`）
- **查询参数**：`schema.parse(request.query)`（如 `devicePageSchema`、`pageQuerySchema`）
- **路径参数**：`z.coerce.bigint().parse(request.params.id)`

### 5.3 校验 schema 示例（@ciyo/shared）

```ts
import { z } from 'zod'
import { DeviceStatus } from '../enums/device-status.js'

export const deviceCreateSchema = z.object({
  name: z.string().min(1, '设备名称不能为空').max(255),
  deviceNo: z.string().min(1, '设备编号不能为空').max(255),
  categoryId: z.coerce.bigint(),
  modelId: z.coerce.bigint().optional(),
  assetsStatus: z.nativeEnum(DeviceStatus).default(DeviceStatus.IN_STOCK),
  // ...
})
```

### 5.4 校验失败处理

- Zod 校验失败 → 抛出 `ZodError` → `error-handler.ts` 返回 `reply.fail(400, '参数校验失败: <field>: <message>')`
- 业务异常 → 抛 `BusinessError(code, msg)`（`lib/errors.ts`）→ 返回对应 `code`（500/510/401/403/404）
- 兜底 → `reply.fail(500, '系统内部异常')`

### 5.5 类型与 ID 约定

- 业务枚举用 `z.nativeEnum(XxxEnum)` 约束取值
- `BigInt` 字段用 `z.coerce.bigint()`（JSON 数字/字符串均可 coerce）
- 分页参数 `pageNum`/`pageSize` 用 `z.coerce.number().int()`

### 5.6 统一异常处理

**文件**：`packages/server/src/plugins/error-handler.ts`

映射规则（对应第4章错误码）：
- `ZodError` → 400（参数校验失败）
- `BusinessError` → 其携带的 `code`（业务异常）
- `401/403/404/405/416` → 对应 HTTP 状态
- 兜底 → 500（系统内部异常）

所有响应均为 `Result<T> = { code, msg, data }`。

---

## 6. 数据库表结构

### 6.1 命名规范

| 规范 | 说明 |
|------|------|
| 数据库引擎 | InnoDB |
| 字符集 | utf8mb4 |
| 表命名 | `sys_` 前缀=系统表, `itam_` 前缀=资产业务表 |
| 列命名 | snake_case |
| 主键 | `id` bigint AUTO_INCREMENT |
| 逻辑删除 | `deleted` tinyint(1) DEFAULT 0, ITAM业务表使用；`del_flag` char(1), 系统表使用 |
| 审计字段 | `create_time` / `update_time` / `create_by` / `update_by` present in most tables |

### 6.2 系统表 (sys_*)

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `sys_user` | 用户信息表 | user_name, nick_name, password, dept_id, status(0正常/1停用), del_flag(0存在/2删除), sex(0男/1女/2未知), extra_info(json) |
| `sys_dept` | 部门表 | parent_id, ancestors(祖级列表), dept_name, status(0正常/1停用), del_flag |
| `sys_role` | 角色信息表 | role_name, role_key, data_scope(1全部/2自定义/3本部门/4本部门及以下), status |
| `sys_user_role` | 用户角色关联表 | user_id + role_id 联合主键 |
| `sys_menu` | 菜单权限表 | parent_id, menu_type(M目录/C菜单/F按钮), perms(权限标识), path, component |
| `sys_role_menu` | 角色菜单关联表 | role_id + menu_id 联合主键 |
| `sys_dict_type` | 字典类型表 | dict_name, dict_type(唯一), status |
| `sys_dict_data` | 字典数据表 | dict_type, dict_label, dict_value, dict_sort, status |
| `sys_config` | 参数配置表 | config_name, config_key, config_value |
| `sys_env_config` | 系统环境配置表 | env_key, env_value(json) — 存系统信息/文件存储配置 |
| `sys_file` | 文件存储表 | origin_name, file_name(uuid), file_path, file_size, file_type, bucket_name |
| `sys_post` | 岗位信息表 | post_code, post_name, level, leader_post |
| `sys_dept_post` | 部门岗位关系表 | dept_id + post_id 唯一, post_show_name(部门岗位显示名称) |
| `sys_user_post` | 用户岗位关联表 | user_id + post_id 联合主键 |
| `sys_role_dept` | 角色部门关联表 | role_id + dept_id 联合主键 |
| `sys_oper_log` | 操作日志记录 | title, business_type, method, oper_url, oper_param, json_result, error_msg |
| `sys_logininfor` | 登录日志 | user_name, ipaddr, status(0成功/1失败), login_time |
| `sys_announcement` | 公告表 | title, content, send_status(0未发布/1已发布/2已撤销), priority(L/M/H), msg_category(1通知/2消息) |
| `sys_announcement_send` | 公告发送表 | announcement_id, user_id, is_read |
| `sys_msg` | 消息表 | title, content, send_status(0未推送/1成功/2失败), type(1短信/2邮件/3微信) |
| `sys_msg_send_detail` | 消息发送明细表 | msg_id, user_id, is_read |
| `sys_msg_template` | 消息模板表 | template_code(唯一), template_content, template_type(1通知/2消息) |
| `sys_custom_form` | 自定义表单表 | form_code(唯一), form_name, form_type |
| `sys_custom_field` | 自定义字段表 | form_id, field_key(唯一), field_label, field_type |
| `sys_custom_field_value` | 自定义字段值表 | field_id, record_id, field_value |
| `sys_rbac_functionality` | 功能权限表 | func_code(唯一), func_name, parent_id |
| `sys_job` | 定时任务表 | job_name, cron_expression, invoke_target, status |
| `sys_job_log` | 定时任务日志表 | job_name, status, exception_info |
| `sys_notice` | 通知公告表 | notice_title, notice_type(1通知/2公告), status(0正常/1关闭) |

### 6.3 ITAM 业务表 (itam_*)

#### 6.3.1 设备域

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `itam_device` | **设备表** — 核心表 | name, **device_no**(唯一, 资产编号), category_id(FK→itam_categories), model_id(FK→itam_models), serial_number, **assets_status**(in_stock/using/scrapped/repairing), assigned_to(FK→sys_user), dept_id(FK→sys_dept), purchase_date, warranty_date, description |
| `itam_device_accessories` | 设备配件关联表 | device_id + accessory_id 唯一, quantity |
| `itam_device_upgrades` | 设备升级记录表 | device_id, accessory_id, operation_type(upgrade/install/uninstall/replace), original_accessory_id(原配件), quantity, note |

**设备状态流转**：
```
in_stock(在库) → using(使用中) → scrapped(已报废)
                → repairing(维修中) → using
```

#### 6.3.2 配件域

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `itam_accessories` | **配件表** | name, asset_number(配件编号), category_id(FK→itam_categories), specifications(规格), quantity(库存数量), min_quantity(最小库存预警), warranty_expiration_date, serial_number |
| `itam_accessory_brands` | 配件品牌关联表 | accessory_id + brand_id 唯一 |

#### 6.3.3 型号/品牌/分类域

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `itam_categories` | **资产分类表** | name, code, parent_id(支持树形), **category_type**(DEVICE/ACCESSORY) |
| `itam_brands` | **品牌表** | name, description |
| `itam_models` | **型号表** | name, model_number(型号编码), category_id(FK→itam_categories) |
| `itam_model_accessories` | 型号配件关联表 | model_id + accessory_id 唯一, quantity(配件数量) |

**分类树结构**（预设）：
```
设备(device): 办公设备 / 服务器 / 网络设备 / 其他设备
配件(accessory):
  ├── 硬件配件: CPU / 内存 / 硬盘 / 主板 / 显卡 / 键盘 / 鼠标 / 显示器 / 其他硬件
  └── 软件配件: 操作系统 / Office软件 / 专业软件 / 其他软件
```

#### 6.3.4 资产分配域

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `itam_allocations` | **资产分配/领用明细表** | asset_id, **asset_type**(device/accessory), owner_id(分配对象ID), **owner_type**(user/location/asset), quantity, **status**(reserved=预约/active=占用中/returned=已归还), allocation_date, expected_return_date, return_date, note |

**分配状态流转**：
```
reserved(预约/规划) → active(占用中) → returned(已归还)
```

#### 6.3.5 盘点域

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `itam_inventory` | **盘点任务表** | task_no(唯一), name, dept_id(FK→sys_dept), creator_id, **status**(pending/in_progress/completed), inventory_date, complete_time |
| `itam_inventory_items` | **盘点明细表** | inventory_id(FK→itam_inventory), device_id(FK→itam_device), **result**(pending/normal/shortage/surplus), check_time, checker_id |

**盘点结果类型**：
- `normal` — 设备正常
- `shortage` — 盘亏（设备丢失）
- `surplus` — 盘盈（多余设备）

#### 6.3.6 故障/维修域

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `itam_fault` | **故障记录表** | fault_no(唯一), asset_type, asset_id, device_id(FK→itam_device), **fault_type**(HARDWARE/SOFTWARE/NETWORK/OTHER), fault_description, report_time, reporter_id, **status**(reported/processing/resolved/closed), resolve_time, resolved_by, resolve_description |
| `itam_repair` | **维修记录表** | repair_no(唯一), device_id, fault_id(FK→itam_fault, 可选关联), **repair_type**(HARDWARE/SOFTWARE/NETWORK/OTHER), applicant_id, **status**(pending/in_progress/completed/cancelled), repair_cost(decimal), repairer_id, result_desc |

**故障状态流转**：
```
reported(已上报) → processing(处理中) → resolved(已解决) / closed(已关闭)
```

**维修状态流转**：
```
pending(待处理) → in_progress(维修中) → completed(已完成) / cancelled(已取消)
```

#### 6.3.7 申请域

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `itam_apply` | **申请记录表** | apply_no(唯一), **apply_type**(device=设备领用/accessory=配件申领/repair=维修申请), asset_id, asset_type, applicant_id, applicant_dept_id, quantity, **status**(pending/approved/rejected/completed), approver_id, approval_time, approval_note |

**申请类型**：
- `device` — 设备领用
- `accessory` — 配件申领
- `repair` — 维修申请

**审批状态流转**：
```
pending(待审批) → approved(已通过) → completed(已完成)
                → rejected(已拒绝)
```

#### 6.3.8 月度统计表

| 表名 | 说明 |
|------|------|
| `itam_assets_monthly_stats` | 资产月度统计表（位于 ciyo-asset/target/classes/sql/） |

---

## 7. 业务约束

### 7.1 设备编号规则

- 格式：`DEV-YYYYMMDD-AAA-0001`（日期 + 随机 + 序号）
- `device_no` 字段全局唯一 (`uk_device_no`)
- 生成模式由 `AssetCodeMode` 枚举控制

### 7.2 设备状态约束

| 状态 | 值 | 说明 |
|------|-----|------|
| `in_stock` | 在库 | 初始状态，未分配 |
| `using` | 使用中 | 已分配给人/部门 |
| `scrapped` | 已报废 | 生命周期结束 |
| `repairing` | 维修中 | 维修流程中 |

### 7.3 配件库存约束

- 每个配件有 `quantity`(当前库存) 和 `min_quantity`(最低库存预警)
- 配件分配后需扣减库存（通过 allocations 管理）
- 配件品牌通过 `itam_accessory_brands` 多对多关联

### 7.4 型号 → 配件组合

- 型号通过 `itam_model_accessories` 定义标准配件组合
- 创建设备时按型号自动关联对应的配件清单到 `itam_device_accessories`

### 7.5 分配规则

- `asset_type` 决定是分配设备还是配件
- `owner_type`(user/location/asset) 决定分配给谁
- 状态 `reserved` → 预约设备（不占用量）
- 状态 `active` → 正式占用（扣减可用量）
- 状态 `returned` → 归还（恢复可用量）

### 7.6 盘点规则

- 盘点按部门范围（`dept_id`）创建任务
- 盘点明细对部门内所有设备逐项核查
- 结果支持：正常(normal)、盘亏(shortage)、盘盈(surplus)

### 7.7 故障/维修关联规则

- 故障上报后可创建关联维修单（`fault_id`）
- 故障状态：reported → processing → resolved/closed
- 维修单状态：pending → in_progress → completed/cancelled

### 7.8 申请审批规则

- 申请类型决定审批流程（设备领用 / 配件申领 / 维修申请）
- 状态：pending → approved → completed / rejected

### 7.9 逻辑删除

- **ITAM 业务表**统一使用 `deleted` tinyint(1) DEFAULT 0，MyBatis-Plus `@TableLogic` 自动过滤
- **系统表**使用 `del_flag` char(1) DEFAULT '0'（'0'=存在 '2'=删除）
- 删除操作为逻辑删除，不做物理删除

### 7.10 权限体系

- 使用 Sa-Token 实现 RBAC 权限
- 菜单权限标识格式：`<模块>:<实体>:<操作>`，如 `itam:device:page`
- 数据权限通过 `data_scope` 控制（全部/自定义/本部门/本部门及以下）
- 资产权限通过 `AssetPermissionUtils.hasAssetPermi(typeCode, action)` 校验
- 功能权限通过 `sys_rbac_functionality` 表管理

---

## 8. API 接口清单

> **v2 说明**：下列接口路径与出入参契约**保持不变**（铁律#3）。v2 以 Fastify 路由重新实现，统一前缀 `/api`，认证由全局钩子处理。下表为待实现/已实现清单，`✅` 表示本轮回填的样板模块，`⬜` 表示待按相同模式实现。

### 8.1 系统管理接口 (ciyo-admin)

| Controller | 路径 | 主要端点 |
|-----------|------|---------|
| SysUserController | `/system/user` | page, detail, add, edit, delete, resetPwd, changeStatus |
| SysDeptController | `/system/dept` | tree, add, edit, delete |
| SysRoleController | `/system/role` | page, detail, add, edit, delete, changeStatus |
| SysMenuController | `/system/menu` | tree, add, edit, delete |
| SysPostController | `/system/post` | page, add, edit, delete |
| SysDictTypeController | `/system/dict/type` | page, add, edit, delete |
| SysDictDataController | `/system/dict/data` | page, add, edit, delete, byType |
| SysConfigController | `/system/config` | page, add, edit, delete |
| SysEnvConfigController | `/system/env-config` | page, add, edit, delete |
| OrganizationController | `/system/organization` | dept tree + user |
| SysOperlogController | `/system/operlog` | page, delete, clean |
| SysLoginController | — | login, logout, getInfo, getRouters |
| SysRegisterController | `/register` | register |
| SysProfileController | `/system/user/profile` | profile, updatePwd, avatar |
| SysAnnouncementController | `/system/announcement` | page, add, edit, delete, send |
| SysMessageController | `/system/message` | page, send |
| SysMsgTemplateController | `/system/msg-template` | page, add, edit, delete |
| SysMsgSendDetailController | `/system/msg-send-detail` | page |

### 8.2 资产业务接口 (ciyo-asset, 路径前缀 /itam)

| Controller | 路径 | 核心端点 |
|-----------|------|---------|
| **DeviceController** | `/itam/device` | page, detail, add, edit, delete, export, scan(扫码), getByNo |
| **AccessoriesController** | `/itam/accessories` | page, detail, add, edit, delete, export |
| **CategoriesController** | `/itam/categories` | tree(按类型), add, edit, delete |
| **ModelsController** | `/itam/models` | page, detail, add, edit, delete, export |
| **BrandsController** | `/itam/brands` | page, add, edit, delete |
| **AllocationsController** | `/itam/allocations` | page(分配详情), allocate(分配), deallocate(归还), delete, export |
| **FaultsController** | `/itam/faults` | page, detail, add(上报), edit, resolve(解决), close, export |
| **RepairsController** | `/itam/repairs` | page, detail, add, edit, complete, cancel, export |
| **InventoryTasksController** | `/itam/inventory` | page, add, edit, delete, start, complete |
| **StocktakeItemsController** | `/itam/inventory-items` | page(盘点明细), check(标记结果) |
| **ApplicationsController** | `/itam/applications` | page, add(创建申请), approve, reject, complete |
| **AssetRequestsController** | `/itam/asset-requests` | 资产请求处理 |
| **DeviceUpgradesController** | `/itam/device-upgrades` | page, add(升级), delete |
| **DeviceAccessoriesController** | `/itam/device-accessories` | page, add, edit, delete |
| **ModelAccessoriesController** | `/itam/model-accessories` | page, add, edit, delete |
| **AccessoryBrandsController** | `/itam/accessory-brands` | page, add, delete |
| **DeviceScanController** | `/itam/device-scan` | 扫码查询设备 |
| **AssetsReportController** | `/itam/assets-report` | 数据中控/报表统计 |
| **PersonalHomeController** | `/itam/personal-home` | 个人首页/仪表板数据 |
| **OfferingController** | `/itam/offering` | 服务提供 |

### 8.3 文件服务 (ciyo-file)

| Controller | 路径 | 端点 |
|-----------|------|------|
| SysFileController | `/file` | upload, download, delete, preview |

### 8.4 定时任务 (ciyo-job)

| Controller | 路径 | 端点 |
|-----------|------|------|
| SysJobController | `/job` | page, add, edit, delete, run, pause, resume |
| SysJobLogController | `/job/log` | page, delete, clean |

### 8.5 公共接口

| Controller | 端点 |
|-----------|------|
| CommonController | 通用（文件下载/资源获取） |
| PublicController | 公开接口（验证码、OAuth回调） |
| HealthController | `/health` 健康检查 |
| SseController | SSE 服务端推送事件 |
| ExcelTemplateController | Excel 模板下载 |

---

## 9. 操作日志规范

### 9.1 @Log 注解

```java
@Log(title = "模块名", businessType = BusinessType.INSERT)
```

记录到 `sys_oper_log` 表，记录内容：
- 操作模块标题、业务类型
- 请求方法名、请求方式(GET/POST...)
- 操作人、部门、IP、地点
- 请求参数（JSON）、返回结果（JSON）
- 操作状态（成功/异常）、错误信息

### 9.2 业务类型

| 枚举值 | 含义 |
|--------|------|
| INSERT | 新增 |
| UPDATE | 修改 |
| DELETE | 删除 |
| EXPORT | 导出 |
| IMPORT | 导入 |
| OTHER | 其他 |

---

## 10. 重构约束（铁律）

> ⚠️ 以下规则是项目重构的硬性约束，任何人不得违反：

1. **本文档是唯一标准**：所有设计决策以 domain.md 为准，代码与文档冲突时以文档为准
2. **禁止修改表结构**：数据库表名、字段名、字段类型、约束关系不可变更
3. **禁止修改 API 出入参**：接口路径、请求参数名/类型、返回字段名/类型不可变更
4. **禁止修改业务逻辑**：状态流转规则、编号生成规则、库存计算规则、权限校验逻辑不可变更
5. **保持向后兼容**：前端现有调用行为不受影响
6. **文档变更必须评审**：如需修改 domain.md，必须完整记录原因和影响面

---

## 附录 A：参考文档

- `CONTEXT.md` — 项目上下文
- `AGENTS.md` — Agent 配置
- `docs/adr/` — 架构决策记录
- `sql/init-refactor.sql` — 完整建库脚本（版本 2.1.0 精简版）
- `docs/ai/Excel导入导出配置指南.md` — Excel 导入导出教程
