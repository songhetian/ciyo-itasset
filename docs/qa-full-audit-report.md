# CIYO IT资产管理系统 - 全面 QA 审计报告

> 生成时间：2026-07-10
> 审计范围：后端（Fastify + Prisma）+ 前端（React + Arco Design）+ 前后端对接
> 审计标准：domain.md 权威契约 + 生产级要求

---

## 总览

| 类别 | 计划数 | 已完成 | 完成率 |
|------|--------|--------|--------|
| 后端业务模块 | 17 | 10 | 59% |
| 后端系统模块 | 15 | 2 | 13% |
| 前端页面 | 20+ | 4 | 20% |
| 前端 API 封装 | 15+ | 1 | 7% |
| 生产级要求 | 12 | 5 | 42% |
| **合计** | **80+** | **22** | **~28%** |

---

## 一、后端缺失模块（高优先级）

### 1.1 ITAM 业务模块缺失

| 模块 | domain.md 路径 | 状态 | 核心功能 |
|------|---------------|------|---------|
| 资产分类 Categories | `/itam/categories` | ❌ 缺失 | 分类树形结构（设备/配件两大分类）、增删改查 |
| 资产分配 Allocations | `/itam/allocations` | ❌ 缺失 | 设备/配件分配、归还、分配详情查询 |
| 申请审批 Applications | `/itam/applications` | ❌ 缺失 | 设备领用、配件申领、维修申请的审批流程 |
| 资产请求 AssetRequests | `/itam/asset-requests` | ❌ 缺失 | 资产请求处理 |
| 设备升级记录 DeviceUpgrades | `/itam/device-upgrades` | ⚠️ 部分 | 升级记录列表、删除（逻辑在 device 模块内，无独立路由） |
| 设备配件关联 DeviceAccessories | `/itam/device-accessories` | ⚠️ 部分 | 设备配件增删改查（逻辑在 device 模块内，无独立路由） |
| 型号配件关联 ModelAccessories | `/itam/model-accessories` | ⚠️ 部分 | 型号配件组合配置（逻辑在 model 模块内，无独立路由） |
| 配件品牌关联 AccessoryBrands | `/itam/accessory-brands` | ⚠️ 部分 | 配件品牌绑定（逻辑在 accessory 模块内，无独立路由） |
| 扫码查询 DeviceScan | `/itam/device-scan` | ❌ 缺失 | 扫码查询设备详情 |
| 数据中控/报表 AssetsReport | `/itam/assets-report` | ❌ 缺失 | 设备统计、库存预警、故障统计、升级记录 |
| 个人首页 PersonalHome | `/itam/personal-home` | ❌ 缺失 | 个人仪表板数据 |
| 服务提供 Offering | `/itam/offering` | ❌ 缺失 | 服务提供模块 |

### 1.2 系统管理模块缺失

| 模块 | domain.md 路径 | 状态 | 核心功能 |
|------|---------------|------|---------|
| 部门管理 Dept | `/system/dept` | ❌ 缺失 | 部门树形结构、增删改查 |
| 菜单管理 Menu | `/system/menu` | ❌ 缺失 | 菜单树形结构、权限标识、增删改查 |
| 岗位管理 Post | `/system/post` | ❌ 缺失 | 岗位列表、增删改查 |
| 字典类型 DictType | `/system/dict/type` | ❌ 缺失 | 字典类型管理 |
| 字典数据 DictData | `/system/dict/data` | ❌ 缺失 | 字典数据管理、按类型查询 |
| 参数配置 Config | `/system/config` | ❌ 缺失 | 系统参数配置 |
| 环境配置 EnvConfig | `/system/env-config` | ❌ 缺失 | 环境变量配置（JSON） |
| 组织架构 Organization | `/system/organization` | ❌ 缺失 | 部门树 + 用户选择器 |
| 操作日志 Operlog | `/system/operlog` | ❌ 缺失 | 操作日志查询、删除、清空 |
| 登录日志 LoginInfo | — | ❌ 缺失 | 登录日志记录与查询 |
| 公告管理 Announcement | `/system/announcement` | ❌ 缺失 | 公告发布、撤回、发送 |
| 消息管理 Message | `/system/message` | ❌ 缺失 | 消息发送（短信/邮件/微信） |
| 消息模板 MsgTemplate | `/system/msg-template` | ❌ 缺失 | 消息模板管理 |
| 消息发送详情 MsgSendDetail | `/system/msg-send-detail` | ❌ 缺失 | 消息发送记录 |
| 文件管理 File | `/file` | ❌ 缺失 | 文件上传、下载、预览、删除 |
| 定时任务 Job | `/job` | ❌ 缺失 | 定时任务增删改查、启动暂停 |
| 定时任务日志 JobLog | `/job/log` | ❌ 缺失 | 定时任务执行日志 |
| 通知公告 Notice | — | ❌ 缺失 | 通知公告管理 |
| 用户个人资料 Profile | `/system/user/profile` | ❌ 缺失 | 个人信息修改、密码修改、头像上传 |
| 注册 Register | `/register` | ⚠️ 部分 | 注册接口在 auth 模块，但需确认完整性 |

---

## 二、前端缺失模块（高优先级）

### 2.1 页面缺失清单

| 页面 | 路径 | 状态 |
|------|------|------|
| 登录页 | `/login` | ✅ 已完成 |
| 仪表盘 | `/dashboard` | ✅ 已完成（骨架，无数据） |
| 用户管理 | `/system/user` | ✅ 已完成（列表骨架，无增删改） |
| 角色管理 | `/system/role` | ✅ 已完成（列表骨架，无增删改） |
| 部门管理 | `/system/dept` | ❌ 缺失 |
| 菜单管理 | `/system/menu` | ❌ 缺失 |
| 岗位管理 | `/system/post` | ❌ 缺失 |
| 字典管理 | `/system/dict` | ❌ 缺失 |
| 参数配置 | `/system/config` | ❌ 缺失 |
| 操作日志 | `/monitor/operlog` | ❌ 缺失 |
| 登录日志 | `/monitor/logininfor` | ❌ 缺失 |
| 定时任务 | `/monitor/job` | ❌ 缺失 |
| 设备管理 | `/itam/device` | ❌ 缺失 |
| 配件管理 | `/itam/accessory` | ❌ 缺失 |
| 型号管理 | `/itam/model` | ❌ 缺失 |
| 品牌管理 | `/itam/brand` | ❌ 缺失 |
| 分类管理 | `/itam/category` | ❌ 缺失 |
| 资产分配 | `/itam/allocation` | ❌ 缺失 |
| 故障管理 | `/itam/fault` | ❌ 缺失 |
| 维修管理 | `/itam/repair` | ❌ 缺失 |
| 盘点管理 | `/itam/stocktake` | ❌ 缺失 |
| 申请审批 | `/itam/apply` | ❌ 缺失 |
| 数据中控 | `/itam/report` | ❌ 缺失 |
| 个人中心 | `/profile` | ❌ 缺失 |
| 404 页面 | — | ❌ 缺失 |
| 403 页面 | — | ❌ 缺失 |

### 2.2 API 封装缺失

前端 `src/api/` 目录只有 `auth.ts` 和 `request.ts`，缺少以下模块的 API 封装：

- user（用户管理 CRUD）
- role（角色管理 CRUD）
- dept（部门管理）
- menu（菜单管理）
- device（设备管理）
- accessory（配件管理）
- model（型号管理）
- brand（品牌管理）
- category（分类管理）
- allocation（资产分配）
- failure（故障管理）
- maintenance（维修管理）
- stocktake（盘点管理）
- apply（申请审批）
- report（数据报表）
- file（文件上传）

### 2.3 前端基础设施缺失

| 项目 | 状态 | 说明 |
|------|------|------|
| 路由守卫/权限控制 | ❌ 缺失 | 只有 token 级别的登录拦截，无菜单/按钮级权限 |
| 动态菜单/路由 | ❌ 缺失 | 菜单硬编码，未从后端获取菜单树 |
| 统一错误提示 | ⚠️ 部分 | 401 有处理，其他错误无统一 toast |
| 全局状态管理 | ⚠️ 部分 | 只有 auth store，缺少 user、menu、app 等 store |
| 布局组件 | ✅ 已完成 | 基础布局存在 |
| 主题配置 | ❌ 缺失 | 明暗主题、主题色切换 |
| 国际化 i18n | ❌ 缺失 | 无多语言支持 |
| 图标库 | ❌ 缺失 | 未引入图标库 |
| 工具函数 | ❌ 缺失 | 日期格式化、权限判断、深拷贝等通用工具 |
| 类型定义 | ❌ 缺失 | 缺少全局 TypeScript 类型定义文件 |

---

## 三、前后端对接问题（中优先级）

### 3.1 统一返回格式不一致

**问题描述：**
- 后端使用 `Result<T> = { code, msg, data }` 格式（见 [result.ts](file:///Users/song/Projects/ciyo-itasset/backend/src/plugins/result.ts)）
- 分页数据结构：后端是 `{ records, total, size, current }`（与 domain.md 一致）
- 前端用户列表页面使用 `data?.list`（见 [List.tsx](file:///Users/song/Projects/ciyo-itasset/frontend/src/pages/user/List.tsx#L45)）

**不一致点：**
- 后端分页字段：`records, total, size, current`
- 前端期望字段：`list, total`（使用 data?.list）
- 前端 `request.ts` 直接返回 `response.data`，未对 `Result<T>` 做统一解构

### 3.2 登录接口字段不匹配

**问题描述：**
- 后端登录返回：`{ token }`（见 [auth/routes.ts](file:///Users/song/Projects/ciyo-itasset/backend/src/modules/auth/routes.ts#L19)）
- 前端 LoginResult 期望：`{ token, user: { id, userName, nickName } }`（见 [auth.ts](file:///Users/song/Projects/ciyo-itasset/frontend/src/api/auth.ts#L8-L15)）

**影响：** 登录后无法获取用户信息，需要额外调用 `/auth/me` 接口。

### 3.3 用户名字段不一致

**问题描述：**
- 后端登录参数：`username`（见 [auth/routes.ts](file:///Users/song/Projects/ciyo-itasset/backend/src/modules/auth/routes.ts#L14)）
- 前端登录参数：`userName`（见 [auth.ts](file:///Users/song/Projects/ciyo-itasset/frontend/src/api/auth.ts#L4)）
- 后端数据库字段：`userName`（Prisma 模型）

### 3.4 代理端口配置

**问题描述：**
- 前端 Vite 代理目标：`http://localhost:3000`（见 [vite.config.ts](file:///Users/song/Projects/ciyo-itasset/frontend/vite.config.ts#L17)）
- 后端端口：需确认是否为 3000（`.env` 中配置）

### 3.5 JWT Payload 字段

**问题描述：**
- 后端 JWT 解码后：`{ userId, username, deptId, dataScope }`（见 [auth.ts](file:///Users/song/Projects/ciyo-itasset/backend/src/plugins/auth.ts#L4-L9)）
- 前端 auth store 中未使用 deptId 和 dataScope
- 需要确认登录时签发的 token 包含哪些字段

---

## 四、生产级缺失项（中高优先级）

### 4.1 安全相关

| 项目 | 状态 | 说明 |
|------|------|------|
| JWT 密钥硬编码 | ⚠️ 风险 | `dev-secret-change-me` 是默认值，生产环境必须更换 |
| JWT 过期时间 | ❌ 缺失 | token 永不过期，存在安全风险 |
| 密码强度校验 | ⚠️ 部分 | 只有最小长度 6，无复杂度要求 |
| 防暴力破解 | ❌ 缺失 | 登录失败次数限制、验证码 |
| CORS 配置 | ⚠️ 风险 | `origin: true` 允许所有来源，生产环境应限制域名 |
| XSS 防护 | ❌ 缺失 | 未引入 xss 过滤 |
| SQL 注入 | ✅ 已防护 | Prisma 参数化查询，安全 |
| 敏感数据加密 | ❌ 缺失 | 手机号、邮箱等敏感字段未加密存储 |
| HTTPS 重定向 | ❌ 缺失 | 生产环境需配置 |

### 4.2 可靠性相关

| 项目 | 状态 | 说明 |
|------|------|------|
| 输入校验 | ✅ 较完善 | Zod schema 校验已覆盖主要模块 |
| 全局异常处理 | ✅ 已完成 | error-handler.ts 覆盖 Zod/Prisma/BusinessError |
| 结构化日志 | ✅ 已完成 | logger.ts + structuredLog |
| 数据库连接池 | ⚠️ 默认配置 | Prisma 默认连接池，生产环境需调优 |
| 接口幂等性 | ❌ 缺失 | 写操作无幂等保障 |
| 接口限流 | ❌ 缺失 | 无速率限制 |
| 健康检查 | ✅ 已完成 | `/health` 端点 |
| 优雅停机 | ❌ 缺失 | 未处理 SIGTERM 信号 |

### 4.3 可维护性相关

| 项目 | 状态 | 说明 |
|------|------|------|
| 单元测试覆盖 | ⚠️ 不足 | 178 个测试，主要是 CRUD happy path，缺少边界和异常场景 |
| E2E 测试 | ❌ 缺失 | 无端到端测试 |
| API 文档 | ❌ 缺失 | 无 Swagger/OpenAPI 文档 |
| 代码注释 | ⚠️ 不足 | 主要文件有注释，业务逻辑缺少注释 |
| 环境变量配置 | ⚠️ 部分 | `.env.example` 存在，需确认完整性 |
| CI/CD 配置 | ❌ 缺失 | 无 GitHub Actions 等 CI 配置 |
| Docker 部署 | ❌ 缺失 | 无 Dockerfile 和 docker-compose |

### 4.4 性能相关

| 项目 | 状态 | 说明 |
|------|------|------|
| 软删除过滤 | ✅ 已完成 | BaseRepository 自动注入 deleted: false |
| 复合索引 | ✅ 已完成 | schema.prisma 中已添加关键索引 |
| N+1 查询 | ⚠️ 部分 | 主要模块已修复，需全面排查 |
| 分页性能 | ⚠️ OFFSET | 大页码性能问题，游标分页待实现 |
| 缓存层 | ❌ 缺失 | 无 Redis 缓存热点数据 |
| 数据库连接池 | ⚠️ 默认 | 生产环境需调优 |

---

## 五、已有模块的已知问题（中优先级）

### 5.1 后端已有模块问题

| 模块 | 问题 | 严重程度 |
|------|------|---------|
| device | 设备分配后状态流转不完整 | 中 |
| device | 设备报废无审批流程 | 低 |
| failure | 故障关闭接口缺失 | 低 |
| failure | originalStatus 字段需确认（状态恢复） | 中 |
| maintenance | 取消接口缺失 | 低 |
| stocktake | 盘点明细独立接口缺失 | 低 |
| stocktake | 盘点结果统计缺失 | 中 |
| user | 重置密码接口缺失 | 中 |
| user | 状态切换接口缺失 | 中 |
| role | 角色菜单关联缺失 | 高 |
| role | 角色部门关联缺失 | 中 |
| 全部模块 | 审计字段 createBy/updateBy 未写入 | 高 |
| 全部模块 | 操作日志未记录 | 高 |

### 5.2 前端已有模块问题

| 页面 | 问题 | 严重程度 |
|------|------|---------|
| Login | 无错误提示 | 中 |
| Login | 无加载状态 | 低 |
| Dashboard | 无实际数据展示 | 中 |
| UserList | 新增/编辑/删除功能未实现 | 高 |
| UserList | 分页数据字段不匹配（list vs records） | 高 |
| RoleList | 新增/编辑/删除功能未实现 | 高 |
| Layout | 菜单硬编码，无动态菜单 | 高 |
| Layout | 无用户信息展示和退出登录 | 中 |
| Layout | 无面包屑导航 | 低 |

---

## 六、实施优先级建议

### P0（阻塞性，必须先做）

1. **前端统一返回格式适配** — 修复 `request.ts` 解析 `Result<T>`，确保所有 API 调用正确获取 data
2. **登录接口字段对齐** — 统一 username/userName，登录返回用户信息
3. **用户/角色管理前端 CRUD 完整实现** — 现有页面只有列表骨架，需补全增删改
4. **审计字段写入** — 所有写操作补全 createBy/updateBy
5. **角色权限关联** — 角色菜单、角色部门关联功能

### P1（核心业务模块）

6. **资产分类模块** — 设备/配件分类树，是其他模块的基础依赖
7. **资产分配模块** — 设备分配/归还，核心业务流程
8. **申请审批模块** — 领用/申领/维修申请审批
9. **部门管理模块** — 数据权限和组织架构的基础
10. **菜单管理模块** — 前端动态菜单和权限的基础

### P2（重要业务模块）

11. **设备管理前端页面**
12. **配件管理前端页面**
13. **型号管理前端页面**
14. **品牌管理前端页面**
15. **故障管理前端页面**
16. **维修管理前端页面**
17. **盘点管理前端页面**

### P3（系统管理与报表）

18. **数据中控/报表模块**
19. **操作日志模块**
20. **文件管理模块**
21. **字典管理模块**
22. **岗位管理模块**
23. **参数配置模块**

### P4（生产级加固）

24. **JWT 过期时间 + 刷新 token**
25. **接口限流 + 防暴力破解**
26. **CORS 生产环境配置**
27. **API 文档（Swagger）**
28. **Docker 部署配置**
29. **CI/CD 流水线**
30. **E2E 测试**

---

## 七、当前可运行验证

### 后端验证
```bash
cd backend
pnpm test       # 178 个测试全部通过
pnpm build      # TypeScript 编译通过
```

### 前端验证
```bash
cd frontend
pnpm dev        # 启动开发服务器（端口 5173）
# 需后端同时运行在 3000 端口才能正常登录
```

---

## 附录：模块依赖关系图

```
系统基础层：
  Dept（部门） ──┐
  Menu（菜单） ──┼──> Role（角色） ──> User（用户）
  Post（岗位） ──┘

业务基础层：
  Category（分类）
  Brand（品牌）
  Accessory（配件）
  Model（型号）── 配件组合

核心业务层：
  Device（设备）── 配件关联 / 升级记录
  Allocation（分配）
  Fault（故障）── Repair（维修）
  Stocktake（盘点）
  Apply（申请审批）

统计报表层：
  AssetsReport（数据中控）
  Operlog（操作日志）
```

---

*报告结束。下一个问题，还是我们先从 P0 开始修复？*
