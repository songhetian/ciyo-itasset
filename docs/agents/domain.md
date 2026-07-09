# IT资产管理系统 - Domain 规范文档

**版本**: 2.1.0  
**创建日期**: 2026-07-07  
**适用范围**: CIYO IT资产管理系统所有诊断、重构、优化操作  
**约束**: 代码与文档冲突时以文档为准，禁止私自修改业务逻辑、表结构、接口出入参

---

## 一、技术栈

### 1.1 后端技术栈

| 分类 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 语言 | Java | 17 | LTS 版本 |
| 框架 | Spring Boot | 3.2.x | 核心框架 |
| ORM | MyBatis-Plus | 3.5.x | 数据库访问 |
| 安全 | Sa-Token | 1.39.x | 权限认证 |
| 加密 | RSA + AES | - | 密码加密传输 |
| 数据库 | MySQL | 8.0+ | 主数据库 |
| 缓存 | Redis | 7.0+ | 缓存、会话 |
| API文档 | Knife4j | 4.3.x | Swagger增强 |

### 1.2 前端技术栈

| 分类 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 语言 | TypeScript | 5.x | 类型安全 |
| 框架 | Vue | 3.x | 核心框架 |
| UI库 | Element Plus | 2.x | UI组件 |
| 构建工具 | Vite | 5.x | 构建工具 |
| 状态管理 | Pinia | 2.x | 全局状态 |
| 路由 | Vue Router | 4.x | 路由管理 |
| HTTP | Axios | 1.x | HTTP请求 |
| 加密 | jsencrypt | - | RSA加密 |

### 1.3 部署技术栈

| 分类 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 容器 | Docker | 24.x | 容器化 |
| 编排 | Docker Compose | 2.x | 多容器编排 |
| Web服务器 | Nginx | 1.25+ | 反向代理 |

---

## 二、分层规范

### 2.1 后端分层架构

```
ciyo-admin (启动模块)
├── ciyo-system (系统核心模块)
│   ├── Controller → API接口层
│   ├── Service/ServiceImpl → 业务逻辑层
│   ├── Mapper → 数据访问层
│   ├── Entity → 数据库实体
│   ├── VO → 视图对象
│   ├── Req → 请求对象
│   └── Config → 配置类
├── ciyo-asset (资产管理业务模块)
│   └── 同上分层结构
├── ciyo-common (公共模块)
│   ├── Util → 工具类
│   ├── Constant → 常量定义
│   ├── Exception → 异常处理
│   └── Aspect → 切面逻辑
├── ciyo-message (消息模块)
├── ciyo-job (定时任务模块)
└── ciyo-file (文件模块)
```

### 2.2 命名规范

| 层 | 命名规则 | 示例 |
|----|---------|------|
| Controller | `${Module}Controller` | `DeviceController` |
| Service | `${Module}Service` | `DeviceService` |
| ServiceImpl | `${Module}ServiceImpl` | `DeviceServiceImpl` |
| Mapper | `${Module}Mapper` | `DeviceMapper` |
| Entity | `${Module}Entity` | `DeviceEntity` |
| VO | `${Module}VO` | `DeviceVO` |
| Req | `${Module}Req` | `DeviceCreateReq` |

### 2.3 Service 层规范

**业务 Service 必须继承 `BaseAssetService` 并实现 4 个抽象方法**：
- `getMapper()` — 返回对应的 Mapper
- `getEntityClass()` — 返回实体类类型
- `convertToVO()` — 实体转 VO
- `convertToEntity()` — Req 转实体

### 2.4 Controller 层规范

**CRUD 操作必须继承 `BaseCrudController` 泛型基类**，自动提供标准 CRUD 接口：
- `POST /{module}` — 创建
- `GET /{module}/{id}` — 详情
- `PUT /{module}/{id}` — 更新
- `DELETE /{module}/{id}` — 删除
- `GET /{module}/list` — 列表查询

---

## 三、数据库表结构

### 3.1 系统基础表

#### sys_user (用户信息表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 用户ID |
| dept_id | BIGINT | INDEX | 部门ID |
| user_name | VARCHAR(30) | NOT NULL, INDEX | 用户账号 |
| nick_name | VARCHAR(30) | NOT NULL | 用户昵称 |
| email | VARCHAR(50) | DEFAULT '' | 用户邮箱 |
| phonenumber | VARCHAR(11) | DEFAULT '' | 手机号码 |
| sex | CHAR(1) | DEFAULT '0' | 用户性别（0男 1女 2未知） |
| avatar | VARCHAR(100) | DEFAULT '' | 头像地址 |
| password | VARCHAR(100) | DEFAULT '' | 密码（AES加密） |
| status | CHAR(1) | DEFAULT '0' | 帐号状态（0正常 1停用） |
| del_flag | CHAR(1) | DEFAULT '0' | 删除标志（0存在 2删除） |
| login_ip | VARCHAR(50) | DEFAULT '' | 最后登录IP |
| login_date | DATETIME | - | 最后登录时间 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | - | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |
| remark | VARCHAR(500) | - | 备注 |
| extra_info | JSON | - | 扩展信息 |

#### sys_dept (部门表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 部门ID |
| parent_id | BIGINT | DEFAULT '0', INDEX | 父部门ID |
| ancestors | VARCHAR(50) | DEFAULT '' | 祖级列表 |
| dept_name | VARCHAR(30) | NOT NULL | 部门名称 |
| order_num | INT | DEFAULT '0' | 显示顺序 |
| leader | VARCHAR(20) | - | 负责人 |
| phone | VARCHAR(11) | - | 联系电话 |
| email | VARCHAR(50) | - | 邮箱 |
| status | CHAR(1) | DEFAULT '0' | 部门状态（0正常 1停用） |
| del_flag | CHAR(1) | DEFAULT '0' | 删除标志 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | - | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

#### sys_role (角色信息表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 角色ID |
| role_name | VARCHAR(30) | NOT NULL | 角色名称 |
| role_key | VARCHAR(100) | NOT NULL, UNIQUE | 角色权限字符串 |
| role_sort | INT | DEFAULT '0' | 显示顺序 |
| data_scope | CHAR(1) | DEFAULT '1' | 数据范围（1全部 2自定义 3本部门 4本部门及以下） |
| status | CHAR(1) | DEFAULT '0' | 角色状态 |
| del_flag | CHAR(1) | DEFAULT '0' | 删除标志 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | - | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

#### sys_menu (菜单权限表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 菜单ID |
| menu_name | VARCHAR(50) | NOT NULL | 菜单名称 |
| parent_id | BIGINT | DEFAULT '0', INDEX | 父菜单ID |
| order_num | INT | DEFAULT '0' | 显示顺序 |
| path | VARCHAR(200) | DEFAULT '' | 路由地址 |
| component | VARCHAR(255) | DEFAULT '' | 组件路径 |
| query | VARCHAR(255) | DEFAULT '' | 路由参数 |
| is_frame | CHAR(1) | DEFAULT '1' | 是否外链（0是 1否） |
| is_cache | CHAR(1) | DEFAULT '0' | 是否缓存（0缓存 1不缓存） |
| menu_type | CHAR(1) | NOT NULL | 菜单类型（M目录 C菜单 F按钮） |
| visible | CHAR(1) | DEFAULT '0' | 菜单状态（0显示 1隐藏） |
| status | CHAR(1) | DEFAULT '0' | 菜单状态 |
| perms | VARCHAR(100) | DEFAULT '' | 权限标识 |
| icon | VARCHAR(100) | DEFAULT '' | 菜单图标 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | - | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

#### sys_dict_type (字典类型表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 字典主键 |
| dict_name | VARCHAR(100) | DEFAULT '' | 字典名称 |
| dict_type | VARCHAR(100) | UNIQUE | 字典类型 |
| status | CHAR(1) | DEFAULT '0' | 状态 |

#### sys_dict_data (字典数据表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 字典编码 |
| dict_sort | INT | DEFAULT '0' | 字典排序 |
| dict_label | VARCHAR(100) | DEFAULT '' | 字典标签 |
| dict_value | VARCHAR(100) | DEFAULT '' | 字典键值 |
| dict_type | VARCHAR(100) | INDEX | 字典类型 |
| css_class | VARCHAR(100) | - | 样式属性 |
| is_default | CHAR(1) | DEFAULT 'N' | 是否默认 |
| status | VARCHAR(2) | DEFAULT '0' | 状态 |

#### sys_env_config (系统环境配置表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 参数主键 |
| env_key | VARCHAR(100) | NOT NULL, INDEX | 配置key |
| env_value | JSON | NOT NULL | 参数键值 |
| update_time | DATETIME | - | 更新时间 |
| create_time | DATETIME | - | 创建时间 |

**核心配置项**:
- `systemInfoConfig`: 系统信息配置（名称、Logo、域名等）
- `fileEnvConfig`: 文件存储配置（OSS类型、上传路径等）

#### sys_oper_log (操作日志记录)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 日志主键 |
| title | VARCHAR(50) | DEFAULT '' | 模块标题 |
| business_type | INT | DEFAULT '0' | 业务类型（0其他 1新增 2修改 3删除） |
| method | VARCHAR(100) | DEFAULT '' | 方法名称 |
| request_method | VARCHAR(10) | DEFAULT '' | 请求方式 |
| oper_name | VARCHAR(50) | DEFAULT '' | 操作人员 |
| dept_name | VARCHAR(50) | DEFAULT '' | 部门名称 |
| oper_url | VARCHAR(255) | DEFAULT '' | 请求URL |
| oper_ip | VARCHAR(50) | DEFAULT '' | 操作IP |
| oper_param | VARCHAR(2000) | DEFAULT '' | 请求参数 |
| json_result | VARCHAR(2000) | DEFAULT '' | 返回参数 |
| status | INT | DEFAULT '0' | 操作状态（0正常 1异常） |
| error_msg | VARCHAR(2000) | DEFAULT '' | 错误消息 |
| oper_time | DATETIME | INDEX | 操作时间 |

### 3.2 ITAM业务表

#### itam_categories (资产分类表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| name | VARCHAR(255) | NOT NULL | 分类名称 |
| code | VARCHAR(50) | INDEX | 分类编码 |
| parent_id | BIGINT | INDEX | 父分类ID |
| category_type | VARCHAR(50) | NOT NULL, INDEX | 分类类型（DEVICE/ACCESSORY） |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

**分类体系**:
- DEVICE: 办公设备、服务器、网络设备、其他设备
- ACCESSORY: 硬件配件(CPU/内存/硬盘/主板/显卡)、软件配件(操作系统/Office/专业软件)

#### itam_brands (品牌表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| name | VARCHAR(255) | NOT NULL, INDEX | 品牌名称 |
| description | VARCHAR(500) | - | 品牌描述 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

#### itam_accessories (配件表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| name | VARCHAR(255) | NOT NULL, INDEX | 配件名称 |
| asset_number | VARCHAR(255) | INDEX | 资产编号 |
| category_id | BIGINT | NOT NULL, INDEX | 分类ID |
| brand_id | BIGINT | INDEX | 品牌ID |
| specifications | VARCHAR(255) | - | 规格 |
| quantity | INT | NOT NULL | 库存数量 |
| min_quantity | INT | - | 最小库存预警 |
| purchase_date | DATE | - | 购买日期 |
| warranty_expiration_date | DATE | - | 过保日期 |
| serial_number | VARCHAR(255) | - | 配件序列号 |
| description | TEXT | - | 描述 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

#### itam_models (型号表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| name | VARCHAR(255) | NOT NULL, INDEX | 型号名称 |
| model_code | VARCHAR(100) | INDEX | 型号编码 |
| category_id | BIGINT | NOT NULL, INDEX | 设备分类ID |
| description | TEXT | - | 型号描述 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

#### itam_model_accessories (型号配件关联表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| model_id | BIGINT | NOT NULL, INDEX | 型号ID |
| accessory_id | BIGINT | NOT NULL, INDEX | 配件ID |
| quantity | INT | DEFAULT '1' | 配件数量 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| UNIQUE | (model_id, accessory_id) | - | 联合唯一 |

#### itam_device (设备表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| name | VARCHAR(255) | NOT NULL, INDEX | 设备名称 |
| asset_number | VARCHAR(255) | NOT NULL, UNIQUE | 资产编号 |
| category_id | BIGINT | NOT NULL, INDEX | 分类ID |
| model_id | BIGINT | INDEX | 型号ID |
| specifications | VARCHAR(255) | - | 规格 |
| serial_number | VARCHAR(255) | - | 设备序列号 |
| assets_status | VARCHAR(50) | NOT NULL, INDEX | 设备状态（in_stock/using/maintenance/scrapped） |
| assigned_to | BIGINT | INDEX | 分配人ID |
| assigned_dept | BIGINT | INDEX | 分配部门ID |
| purchase_date | DATE | - | 购买日期 |
| warranty_expiration_date | DATE | - | 过保日期 |
| scrapped_date | DATE | - | 报废日期 |
| description | TEXT | - | 描述 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| update_by | BIGINT | - | 更新者ID |
| update_time | DATETIME | - | 更新时间 |

**设备状态枚举**:
- `in_stock`: 在库
- `using`: 使用中
- `maintenance`: 维修中
- `scrapped`: 已报废

#### itam_device_accessories (设备配件清单表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| device_id | BIGINT | NOT NULL, INDEX | 设备ID |
| accessory_id | BIGINT | NOT NULL, INDEX | 配件ID |
| quantity | INT | DEFAULT '1' | 数量 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| UNIQUE | (device_id, accessory_id) | - | 联合唯一 |

#### itam_device_upgrades (设备升级记录表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| device_id | BIGINT | NOT NULL, INDEX | 设备ID |
| accessory_id | BIGINT | NOT NULL, INDEX | 配件ID |
| operation_type | VARCHAR(50) | NOT NULL, INDEX | 操作类型（ADD/REPLACE/REMOVE） |
| original_accessory_id | BIGINT | - | 原配件ID（替换时使用） |
| quantity | INT | DEFAULT '1' | 数量 |
| note | VARCHAR(255) | - | 备注 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 操作人ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 操作时间 |

#### itam_allocations (资产分配表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| asset_id | BIGINT | NOT NULL, INDEX | 资产ID |
| asset_type | VARCHAR(50) | NOT NULL, INDEX | 资产类型 |
| owner_id | BIGINT | INDEX | 分配对象ID |
| owner_type | VARCHAR(50) | NOT NULL | 分配对象类型 |
| quantity | INT | DEFAULT '1' | 分配数量 |
| allocation_date | DATETIME | DEFAULT CURRENT_TIMESTAMP | 分配时间 |
| expected_return_date | DATETIME | - | 预计归还时间 |
| return_date | DATETIME | - | 实际归还时间 |
| status | VARCHAR(50) | DEFAULT 'ACTIVE', INDEX | 分配状态 |
| note | VARCHAR(255) | - | 备注 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 操作人ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

#### itam_inventory (盘点记录表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| inventory_code | VARCHAR(100) | NOT NULL, UNIQUE | 盘点编号 |
| dept_id | BIGINT | INDEX | 部门ID |
| inventory_date | DATETIME | DEFAULT CURRENT_TIMESTAMP | 盘点时间 |
| status | VARCHAR(50) | DEFAULT 'PENDING', INDEX | 盘点状态 |
| note | VARCHAR(255) | - | 备注 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |
| create_by | BIGINT | - | 创建者ID |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

#### itam_inventory_items (盘点明细项表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| inventory_id | BIGINT | NOT NULL, INDEX | 盘点记录ID |
| asset_id | BIGINT | NOT NULL, INDEX | 资产ID |
| asset_type | VARCHAR(50) | NOT NULL, INDEX | 资产类型 |
| status | VARCHAR(50) | DEFAULT 'NORMAL' | 盘点状态（NORMAL/MISSING/FOUND） |
| note | VARCHAR(255) | - | 备注 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |

#### itam_fault (故障记录表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| device_id | BIGINT | NOT NULL, INDEX | 设备ID |
| fault_type | VARCHAR(50) | NOT NULL | 故障类型 |
| fault_description | TEXT | - | 故障描述 |
| report_time | DATETIME | DEFAULT CURRENT_TIMESTAMP, INDEX | 上报时间 |
| reporter_id | BIGINT | - | 上报人ID |
| status | VARCHAR(50) | DEFAULT 'REPORTED', INDEX | 故障状态（REPORTED/PROCESSING/RESOLVED） |
| resolve_time | DATETIME | - | 解决时间 |
| resolved_by | BIGINT | - | 解决人ID |
| resolve_description | TEXT | - | 解决描述 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |

#### itam_repair (维修记录表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| device_id | BIGINT | NOT NULL, INDEX | 设备ID |
| fault_id | BIGINT | INDEX | 关联故障ID |
| repair_type | VARCHAR(50) | NOT NULL | 维修类型 |
| repair_description | TEXT | - | 维修描述 |
| repair_date | DATETIME | DEFAULT CURRENT_TIMESTAMP, INDEX | 维修时间 |
| repairer_id | BIGINT | - | 维修人ID |
| status | VARCHAR(50) | DEFAULT 'PENDING', INDEX | 维修状态（PENDING/PROCESSING/COMPLETED） |
| repair_cost | DECIMAL(18,2) | - | 维修费用 |
| note | VARCHAR(255) | - | 备注 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |

#### itam_apply (申请表)
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 主键 |
| apply_type | VARCHAR(50) | NOT NULL | 申请类型（device/accessory/maintenance） |
| asset_id | BIGINT | - | 资产ID |
| asset_type | VARCHAR(50) | - | 资产类型 |
| applicant_id | BIGINT | NOT NULL | 申请人ID |
| applicant_dept_id | BIGINT | - | 申请部门ID |
| description | TEXT | - | 申请描述 |
| quantity | INT | DEFAULT '1' | 数量 |
| status | VARCHAR(50) | DEFAULT 'PENDING' | 审批状态（PENDING/APPROVED/REJECTED/CANCELED） |
| approver_id | BIGINT | - | 审批人ID |
| approval_time | DATETIME | - | 审批时间 |
| deleted | TINYINT(1) | DEFAULT '0', INDEX | 逻辑删除 |

---

## 四、统一返回格式

### 4.1 后端响应格式

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {}
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 状态码，200 表示成功，非 200 表示失败 |
| msg | string | 提示信息，失败时返回错误原因 |
| data | T | 响应数据，泛型，可为任意类型 |

### 4.2 分页响应格式

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {
    "records": [],
    "total": 100,
    "size": 10,
    "current": 1,
    "pages": 10
  }
}
```

### 4.3 前端响应类型定义

```typescript
interface BaseResponse<T = unknown> {
  code: number
  msg: string
  data: T
}
```

---

## 五、错误码规范

### 5.1 后端错误码

| 错误码 | 含义 | 说明 |
|--------|------|------|
| 200 | SUCCESS | 接口成功 |
| 401 | UNAUTHORIZED | 未登录 |
| 403 | FORBIDDEN | 权限不足 |
| 404 | NOT_FOUND | 找不到该请求 |
| 405 | SIGN_FAIL_CODE | 非法签名 |
| 416 | NEED_VERIFICATION | 需要验证的请求 |
| 500 | FAIL | 接口失败，发生异常 |
| 510 | SPECIAL_FAIL | 业务异常，前端不自动拦截 |

### 5.2 前端错误码

| 错误码 | 含义 | 说明 |
|--------|------|------|
| 200 | success | 成功 |
| 400 | error | 错误 |
| 401 | unauthorized | 未授权 |
| 403 | forbidden | 禁止访问 |
| 404 | notFound | 未找到 |
| 408 | requestTimeout | 请求超时 |
| 500 | internalServerError | 服务器错误 |
| 502 | badGateway | 网关错误 |
| 503 | serviceUnavailable | 服务不可用 |
| 504 | gatewayTimeout | 网关超时 |

### 5.3 错误处理流程

1. **后端全局异常处理器**捕获所有异常，统一封装为 `Result` 格式
2. **前端响应拦截器**判断 `code`：
   - `200` → 返回数据
   - `401` → 自动登出
   - `500` → 弹出"系统繁忙"提示
   - 其他 → 弹出 `msg` 内容

---

## 六、校验规则

### 6.1 前端校验

| 字段类型 | 校验规则 |
|----------|---------|
| 必填字段 | `required: true` |
| 邮箱 | `type: 'email'` |
| 手机号 | 正则 `^1[3-9]\d{9}$` |
| 数字 | `type: 'number'` |
| 正整数 | `type: 'integer', min: 1` |
| 长度限制 | `min: N, max: M` |

### 6.2 后端校验

使用 Jakarta Validation 注解：

| 注解 | 说明 | 示例 |
|------|------|------|
| `@NotBlank` | 非空字符串 | `@NotBlank(message = "名称不能为空")` |
| `@NotNull` | 非空 | `@NotNull(message = "分类不能为空")` |
| `@Min` | 最小值 | `@Min(value = 0, message = "数量不能为负")` |
| `@Size` | 长度限制 | `@Size(max = 255, message = "名称过长")` |
| `@Pattern` | 正则校验 | `@Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式错误")` |
| `@Email` | 邮箱格式 | `@Email(message = "邮箱格式错误")` |

### 6.3 特殊校验规则

| 校验项 | 规则 |
|--------|------|
| 资产编号 | 全局唯一，格式自定义 |
| 设备状态 | 必须为枚举值之一 |
| 配件数量 | 库存分配时不能超过当前库存 |
| 密码强度 | 至少8位，包含大小写字母和数字 |
| 文件大小 | 单文件最大50MB |

---

## 七、业务约束

### 7.1 设备生命周期

```
新建 → in_stock(在库) → using(使用中) → [maintenance(维修中)] → scrapped(已报废)
```

**状态流转规则**:
- `in_stock → using`: 分配操作或申请审批通过
- `using → maintenance`: 报故障或管理员直接修改
- `maintenance → using`: 维修完成自动恢复
- `using → scrapped`: 管理员直接报废

### 7.2 型号与设备关系

1. 型号是配件的组合配置清单（独立实体）
2. 型号分配给设备时，生成"初始配件清单"到 `itam_device_accessories` 表
3. 分配后设备配件与型号解耦，独立升级不影响型号
4. 设备升级后仍显示原型号名称（型号只是历史初始配置标识）

### 7.3 设备升级规则

**操作类型**:
- `ADD`: 增加配件（原设备无此配件）
- `REPLACE`: 替换配件（去掉旧配件，换成新的）
- `REMOVE`: 减少配件（移除某个配件）

**配件数量含义**:
- 数量代表"个数"（如：2根16G内存 = 32G总内存）
- 查询设备时根据型号和升级表重新计算配件配置

### 7.4 配件库存规则

- 配件设置数量和预警阈值
- 配件分配出去减少库存
- 耗材作为配件分类的一种，绑定到具体设备
- 库存预警：当库存数量低于最小库存时提醒

### 7.5 申请审批流程

| 申请类型 | 审批通过后生成记录 |
|----------|-------------------|
| 设备领用 | 生成设备分配记录 |
| 配件申领 | 生成配件出库记录（扣减库存） |
| 维修申请 | 生成维修单 |

**审批规则**:
- 审批人：申请人指定具体用户
- 审批节点：单节点
- 审批结果：批准 / 拒绝 / 取消

### 7.6 盘点规则

- 按部门全量盘点
- 盘点结果：NORMAL(正常) / MISSING(盘亏) / FOUND(盘盈)
- 已报废设备仍存在：标记为「正常」

### 7.7 操作日志规则

- 记录所有 CRUD、分配、升级、故障处理操作
- 存储完整 JSON 快照（变更前后）
- 数据保留1年
- 支持导出

### 7.8 权限控制规则

- 保留 RBAC（角色-菜单-按钮）
- 部门数据权限隔离（A部门管理员只能看A部门设备）
- 数据范围：1全部 / 2自定义 / 3本部门 / 4本部门及以下

### 7.9 安全规则

- 密码传输：前端 RSA 公钥加密 → 后端 RSA 私钥解密 → AES 验证存储
- Token 名称：`Authorization`（同时也是 Cookie 名称）
- Token 有效期：3600秒（1小时）
- 支持同一账号多地登录

---

## 八、API 规范

### 8.1 接口前缀

所有 API 接口统一前缀：`/api`

### 8.2 认证方式

- 登录接口：`POST /api/login`
- 其他接口：请求头携带 `Authorization: <token>`

### 8.3 登录接口

**请求**:
```json
POST /api/login
{
  "username": "admin",
  "password": "<RSA加密后的密码>"
}
```

**响应**:
```json
{
  "code": 200,
  "msg": "登录成功",
  "data": {
    "token": "xxx",
    "user": { ... }
  }
}
```

### 8.4 菜单接口

**请求**:
```
GET /api/getRouters
```

**响应**:
```json
{
  "code": 200,
  "msg": "操作成功",
  "data": [
    {
      "path": "/system",
      "component": "system/index",
      "meta": {
        "title": "系统管理",
        "icon": "system"
      },
      "children": [...]
    }
  ]
}
```

### 8.5 CRUD 接口规范

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/{module}` | 创建 |
| GET | `/api/{module}/{id}` | 详情 |
| PUT | `/api/{module}/{id}` | 更新 |
| DELETE | `/api/{module}/{id}` | 删除 |
| GET | `/api/{module}/list` | 列表查询（支持分页） |

---

## 九、数据库约束与索引

### 9.1 外键约束

| 表 | 外键字段 | 关联表 | 说明 |
|----|---------|--------|------|
| itam_device | category_id | itam_categories | 设备分类 |
| itam_device | model_id | itam_models | 设备型号 |
| itam_device | assigned_to | sys_user | 分配用户 |
| itam_device | assigned_dept | sys_dept | 分配部门 |
| itam_accessories | category_id | itam_categories | 配件分类 |
| itam_accessories | brand_id | itam_brands | 配件品牌 |
| itam_models | category_id | itam_categories | 型号分类 |
| itam_model_accessories | model_id | itam_models | 型号ID |
| itam_model_accessories | accessory_id | itam_accessories | 配件ID |
| itam_device_accessories | device_id | itam_device | 设备ID |
| itam_device_accessories | accessory_id | itam_accessories | 配件ID |
| itam_device_upgrades | device_id | itam_device | 设备ID |
| itam_device_upgrades | accessory_id | itam_accessories | 配件ID |
| itam_allocations | asset_id | itam_device/itam_accessories | 资产ID |
| itam_allocations | owner_id | sys_user/sys_dept | 分配对象 |
| itam_inventory | dept_id | sys_dept | 盘点部门 |
| itam_inventory_items | inventory_id | itam_inventory | 盘点记录 |
| itam_fault | device_id | itam_device | 设备ID |
| itam_fault | reporter_id | sys_user | 上报人 |
| itam_fault | resolved_by | sys_user | 解决人 |
| itam_repair | device_id | itam_device | 设备ID |
| itam_repair | fault_id | itam_fault | 故障ID |
| itam_apply | asset_id | itam_device/itam_accessories | 资产ID |
| itam_apply | applicant_id | sys_user | 申请人 |
| itam_apply | approver_id | sys_user | 审批人 |

### 9.2 索引优化

| 表 | 索引字段 | 索引类型 | 用途 |
|----|---------|---------|------|
| itam_device | assets_status | NORMAL | 状态筛选 |
| itam_device | assigned_to | NORMAL | 按用户查询 |
| itam_device | assigned_dept | NORMAL | 按部门查询 |
| itam_device | asset_number | UNIQUE | 资产编号唯一 |
| itam_accessories | category_id | NORMAL | 分类筛选 |
| itam_accessories | brand_id | NORMAL | 品牌筛选 |
| itam_accessories | quantity | NORMAL | 库存统计 |
| itam_fault | status | NORMAL | 故障状态统计 |
| itam_fault | report_time | NORMAL | 时间范围查询 |
| itam_inventory | dept_id | NORMAL | 按部门盘点 |
| itam_inventory | status | NORMAL | 盘点状态筛选 |
| sys_user | dept_id | NORMAL | 部门用户查询 |
| sys_user | user_name | NORMAL | 用户名查询 |
| sys_menu | parent_id | NORMAL | 菜单树查询 |

---

## 十、数据存储规则

### 10.1 逻辑删除

所有业务表使用 `deleted` 字段进行逻辑删除：
- `0`: 正常（未删除）
- `1`: 已删除

### 10.2 时间字段

所有表包含标准审计字段：
- `create_time`: 创建时间（默认 CURRENT_TIMESTAMP）
- `update_time`: 更新时间（NULL）
- `create_by`: 创建者ID
- `update_by`: 更新者ID

### 10.3 JSON 字段

- `sys_user.extra_info`: 用户扩展信息（JSON格式）
- `sys_env_config.env_value`: 环境配置值（JSON格式）

### 10.4 数据保留

| 数据类型 | 保留期限 |
|----------|---------|
| 操作日志 | 1年 |
| 登录记录 | 按需清理 |
| 业务数据 | 永久保留（逻辑删除） |

---

## 十一、关键配置

### 11.1 数据库连接

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3307/ciyo_itam?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8mb4
    username: ciyo
    password: ciyo123456
```

### 11.2 Redis 配置

```yaml
spring:
  data:
    redis:
      host: localhost
      port: 6379
      password:
```

### 11.3 API 前缀

```yaml
platform:
  api-prefix: /api
```

### 11.4 加密配置

```yaml
ciyo:
  security:
    aes-key: CiyoCloud@2024#IT&Asset!Secure

password:
  rsa:
    private-key: <RSA私钥>
    public-key: <RSA公钥>
```

---

## 十二、文档约束

**重要**: 后续所有诊断、重构、优化操作必须严格以本文件和 `CONTEXT.md` 为唯一标准。代码与文档冲突时以文档为准，禁止私自修改业务逻辑、表结构、接口出入参。

**修改流程**:
1. 提出修改申请
2. 更新 domain.md 和 CONTEXT.md
3. 执行代码修改
4. 验证测试通过

---

**文档版本**: 2.1.0  
**最后更新**: 2026-07-07  
**责任团队**: CIYO IT资产管理系统开发团队
