# CIYO IT资产管理系统 - 架构修复详细流程

## 一、修复路线图概览

### 总体时间估算：8-10天

```
阶段1（2天）: 全局基础设施加固
  ├── 全局异常处理（0.5天）
  ├── 参数校验规范（1天）
  └── 数据库索引优化（0.5天）

阶段2（3天）: 业务层架构优化
  ├── 报表查询逻辑抽取（0.5天）
  ├── AssetsReportService 跨层调用修复（1天）
  └── 操作日志注解完善（1.5天）

阶段3（3天）: 性能优化
  ├── 剩余 N+1 查询改造（1天）
  ├── 分页工具统一封装（0.5天）
  └── 缓存策略设计与实现（1.5天）

阶段4（2天）: 深度改造与验收
  ├── BaseAssetService 深度化（1天）
  └── 全量测试与回归验证（1天）
```

---

## 二、阶段1：全局基础设施加固（2天）

### 1.1 全局异常处理（0.5天）

**目标**：统一错误响应格式，捕获所有未处理异常

**步骤**：

```
Step 1: 创建 GlobalExceptionHandler.java
  ├── 位置: ciyo-asset/src/main/java/com/ciyocloud/itam/exception/
  ├── 注解: @RestControllerAdvice
  ├── 方法:
    ├── handleBusinessException(BusinessException)
    ├── handleValidationException(MethodArgumentNotValidException)
    ├── handleConstraintViolation(ConstraintViolationException)
    ├── handleException(Exception)  // 兜底处理
  └── 响应格式: Result.error(code, message)

Step 2: 定义错误码枚举
  ├── 位置: ciyo-asset/src/main/java/com/ciyocloud/itam/exception/
  └── 枚举: BusinessErrorCode (VALIDATION_ERROR, SYSTEM_ERROR, NOT_FOUND 等)

Step 3: 测试验证
  ├── 创建 GlobalExceptionHandlerTest.java
  └── 验证各类异常的响应格式统一
```

**涉及文件**：
- `ciyo-asset/src/main/java/com/ciyocloud/itam/exception/GlobalExceptionHandler.java`（新建）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/exception/BusinessErrorCode.java`（新建）

**验证标准**：
- 所有接口返回统一的 `Result` 格式
- 业务异常返回具体错误码和消息
- 系统异常返回通用错误，不泄露堆栈信息
- 参数校验异常返回字段级错误信息

---

### 1.2 参数校验规范（1天）

**目标**：为所有接口添加参数校验，在入口处拦截非法数据

**步骤**：

```
Step 1: 检查现有校验注解使用情况
  ├── 已有: DeviceController, AccessoriesController, ModelsController, CategoriesController
  └── 缺失: 其他所有 Controller

Step 2: 为请求类添加校验注解
  ├── DevicePageReq.java:
    ├── @NotNull(message = "页码不能为空") on current
    ├── @Min(value = 1, message = "页码最小为1") on current
    └── @Min(value = 1, message = "每页数量最小为1") on size
  ├── AccessoriesPageReq.java: 同上
  ├── AllocationsPageReq.java: 同上
  ├── BatchAllocationReq.java:
    ├── @NotEmpty(message = "设备ID列表不能为空") on deviceIds
    └── @NotNull(message = "用户ID不能为空") on userId
  └── ReturnDeviceReq.java:
    └── @NotNull(message = "分配ID不能为空") on allocationId

Step 3: 为 Controller 添加 @Validated 注解
  ├── 在所有 Controller 方法参数前添加 @Validated
  ├── 使用分组校验: @Validated({AddGroup.class}) / @Validated({UpdateGroup.class})

Step 4: 测试验证
  └── 验证各接口的参数校验是否生效
```

**涉及文件**：
- `ciyo-asset/src/main/java/com/ciyocloud/itam/req/*.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/controller/*.java`（修改）

**验证标准**：
- 所有请求参数有明确的校验规则
- 非法参数能被拦截并返回清晰的错误信息
- 校验错误包含字段名和具体错误原因

---

### 1.3 数据库索引优化（0.5天）

**目标**：为高频查询字段添加索引，提升查询性能

**步骤**：

```
Step 1: 分析高频查询场景
  ├── 设备扫码: itam_device.device_no
  ├── 设备状态筛选: itam_device.assets_status
  ├── 设备型号筛选: itam_device.model_id
  ├── 设备部门筛选: itam_device.dept_id
  ├── 配件分类筛选: itam_accessories.category_id
  ├── 型号分类筛选: itam_models.category_id
  └── 分配记录查询: itam_allocations.owner_type + owner_id

Step 2: 创建 SQL 迁移脚本
  ├── 位置: ciyo-asset/src/main/resources/migration/
  └── 脚本名: V20260707__add_indexes.sql

Step 3: 添加索引语句
  ├── CREATE INDEX idx_device_no ON itam_device(device_no);
  ├── CREATE INDEX idx_device_status ON itam_device(assets_status);
  ├── CREATE INDEX idx_device_model ON itam_device(model_id);
  ├── CREATE INDEX idx_device_dept ON itam_device(dept_id);
  ├── CREATE INDEX idx_accessories_category ON itam_accessories(category_id);
  ├── CREATE INDEX idx_models_category ON itam_models(category_id);
  └── CREATE INDEX idx_allocations_owner ON itam_allocations(owner_type, owner_id);

Step 4: 验证索引效果
  ├── 使用 EXPLAIN 分析查询计划
  └── 确认索引被正确使用
```

**涉及文件**：
- `ciyo-asset/src/main/resources/migration/V20260707__add_indexes.sql`（新建）

**验证标准**：
- 索引创建成功
- 高频查询使用索引（EXPLAIN 显示 type = ref/range）
- 查询性能提升明显

---

## 三、阶段2：业务层架构优化（3天）

### 2.1 报表查询逻辑抽取（0.5天）

**目标**：消除 AssetsReportServiceImpl 中的重复代码

**步骤**：

```
Step 1: 分析重复模式
  ├── getLatestMonth() - 获取最新月份 (重复4次)
  ├── mapAssetType() - 枚举映射 (重复2次)
  ├── convertMapToVO() - Map转VO (重复3次)
  └── fillMissingMonths() - 补全缺失月份 (重复1次)

Step 2: 创建 ReportQueryHelper.java
  ├── 位置: ciyo-asset/src/main/java/com/ciyocloud/itam/util/
  ├── 方法:
    ├── String getLatestMonth(AssetsMonthlyStatsMapper mapper)
    ├── AssetsReportVO convertMapToVO(Map<String, Object> map)
    ├── void mapAssetType(AssetsReportVO vo, String typeCode)
    └── List<AssetsReportVO> fillMissingMonths(List<AssetsReportVO> data, List<String> months)

Step 3: 重构 AssetsReportServiceImpl
  ├── 注入 ReportQueryHelper
  ├── 替换所有重复代码为方法调用
  └── 代码量从 220 行减少到 ~80 行

Step 4: 测试验证
  └── 确保报表数据输出不变
```

**涉及文件**：
- `ciyo-asset/src/main/java/com/ciyocloud/itam/util/ReportQueryHelper.java`（新建）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/AssetsReportServiceImpl.java`（修改）

**验证标准**：
- 报表数据输出与改造前完全一致
- 代码行数减少 60% 以上
- 所有报表接口正常工作

---

### 2.2 AssetsReportService 跨层调用修复（1天）

**目标**：消除 Service 层对 Mapper 的直接依赖

**步骤**：

```
Step 1: 分析当前依赖
  ├── AssetsReportServiceImpl 依赖:
    ├── AssetsMonthlyStatsMapper ✓ (合理，专属Mapper)
    ├── DeviceMapper ✗ (跨层，应通过 DeviceService)
    └── AccessoriesMapper ✗ (跨层，应通过 AccessoriesService)

Step 2: 在 DeviceService 中新增方法
  ├── Long countDevices() - 统计设备总数
  └── 实现: return count(new QueryWrapper<DeviceEntity>().eq("deleted", 0));

Step 3: 在 AccessoriesService 中新增方法
  ├── Long sumQuantity() - 统计配件总数量
  └── 实现: 使用 SQL 聚合查询

Step 4: 修改 AssetsReportServiceImpl
  ├── 移除 DeviceMapper 和 AccessoriesMapper 依赖
  ├── 注入 DeviceService 和 AccessoriesService
  ├── 替换 mapper 调用为 service 调用

Step 5: 测试验证
  ├── 创建 AssetsReportServiceImplTest.java
  └── 验证统计数据正确性
```

**涉及文件**：
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/DeviceService.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/DeviceServiceImpl.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/AccessoriesService.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/AccessoriesServiceImpl.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/AssetsReportServiceImpl.java`（修改）

**验证标准**：
- AssetsReportServiceImpl 不再直接依赖任何 Mapper
- 统计数据与改造前完全一致
- 符合分层架构原则

---

### 2.3 操作日志注解完善（1.5天）

**目标**：在关键业务方法上添加 @Log 注解，确保完整审计追踪

**步骤**：

```
Step 1: 检查现有 @Log 注解和切面
  ├── 位置: ciyo-common/src/main/java/com/ciyocloud/oplog/
  ├── 注解: @Log(title, businessType, operatorType)
  └── 切面: LogAspect.java (已有)

Step 2: 标记需要记录日志的方法
  ├── DeviceServiceImpl:
    ├── save() - 新增设备
    ├── updateById() - 更新设备
    ├── removeDevicesByIds() - 删除设备
    ├── scrap() - 设备报废
    ├── recover() - 恢复设备
    ├── allocate() - 设备分配
    └── deallocate() - 设备归还

  ├── AccessoriesServiceImpl:
    ├── save() - 新增配件
    ├── updateById() - 更新配件
    └── removeByIds() - 删除配件

  ├── ModelsServiceImpl:
    ├── save() - 新增型号
    ├── updateById() - 更新型号
    └── removeByIds() - 删除型号

  ├── DeviceUpgradesServiceImpl:
    ├── upgrade() - 设备升级
    └── removeByIds() - 删除升级记录

  ├── FailuresServiceImpl (如果存在):
    ├── reportFailure() - 故障上报
    ├── processFailure() - 处理故障
    └── resolveFailure() - 修复故障

  └── MaintenanceServiceImpl (如果存在):
    ├── create() - 创建维修单
    ├── process() - 处理维修
    └── complete() - 完成维修

Step 3: 添加 @Log 注解
  ├── 示例: @Log(title = "设备管理", businessType = BusinessType.INSERT, operatorType = OperatorType.MANAGE)

Step 4: 测试验证
  ├── 执行各项业务操作
  └── 验证操作日志表有对应的记录
```

**涉及文件**：
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/*.java`（修改）

**验证标准**：
- 关键业务操作都有对应的操作日志记录
- 日志包含操作人、操作时间、操作类型、操作对象
- 变更前后数据快照正确记录

---

## 四、阶段3：性能优化（3天）

### 4.1 剩余 N+1 查询改造（1天）

**目标**：优化配件、型号模块的多次查询问题

**步骤**：

```
Step 1: 分析配件查询
  ├── 当前: 查询配件列表后，可能需要多次查询分类、品牌信息
  └── 优化: 在 AccessoriesMapper.xml 中使用 JOIN 查询

Step 2: 优化配件列表查询
  ├── 修改 AccessoriesMapper.xml:
    ├── 添加 selectPageVoWithCategoryAndBrands
    ├── JOIN itam_categories ON category_id
    └── JOIN itam_accessory_brands + itam_brands 获取品牌信息

Step 3: 分析型号查询
  ├── 当前: 查询型号列表后，可能需要多次查询分类信息
  └── 优化: 在 ModelsMapper.xml 中使用 JOIN 查询

Step 4: 优化型号列表查询
  ├── 修改 ModelsMapper.xml:
    ├── 添加 selectPageVoWithCategory
    └── JOIN itam_categories ON category_id

Step 5: 测试验证
  └── 确保列表数据完整，查询次数减少

Step 6: 检查其他潜在 N+1
  ├── DeviceUpgradesServiceImpl - 设备升级查询
  └── FailuresServiceImpl - 故障查询
```

**涉及文件**：
- `ciyo-asset/src/main/resources/mapper/itam/AccessoriesMapper.xml`（修改）
- `ciyo-asset/src/main/resources/mapper/itam/ModelsMapper.xml`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/AccessoriesServiceImpl.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/ModelsServiceImpl.java`（修改）

**验证标准**：
- 查询次数从 N+1 减少到 1 次
- 列表数据完整，包含关联信息
- 查询性能提升明显

---

### 4.2 分页工具统一封装（0.5天）

**目标**：统一分页转换逻辑，减少重复代码

**步骤**：

```
Step 1: 分析当前分页模式
  ├── PageRequest.toMpPage() → Page<T>
  ├── new PageResultVO(mpPage) → PageResultVO<T>
  └── QueryWrapperUtils.toSimpleQuery(query) → QueryWrapper<T>

Step 2: 创建 PageUtils.java
  ├── 位置: ciyo-common/src/main/java/com/ciyocloud/common/util/
  ├── 方法:
    ├── static <T> PageResultVO<T> toPageResult(Page<T> mpPage)
    ├── static <T> PageResultVO<T> toPageResult(Page<T> mpPage, List<V> records)
    └── static <T> QueryWrapper<T> buildQuery(T query)

Step 3: 重构 BaseCrudController
  ├── 使用 PageUtils.toPageResult() 替代手动转换
  └── 使用 PageUtils.buildQuery() 替代 QueryWrapperUtils

Step 4: 测试验证
  └── 确保分页功能正常
```

**涉及文件**：
- `ciyo-common/src/main/java/com/ciyocloud/common/util/PageUtils.java`（新建）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/controller/BaseCrudController.java`（修改）

**验证标准**：
- 分页功能与改造前完全一致
- 代码更简洁，减少重复

---

### 4.3 缓存策略设计与实现（1.5天）

**目标**：使用 Redis 缓存高频查询数据，提升系统性能

**步骤**：

```
Step 1: 分析缓存需求
  ├── 分类数据: 不常变化，高频查询
  ├── 品牌数据: 不常变化，高频查询
  ├── 型号数据: 不常变化，中高频查询
  ├── 设备汇总统计: 变化频率低，高频查询
  └── 配件库存统计: 变化频率中，高频查询

Step 2: 创建缓存管理类
  ├── 位置: ciyo-asset/src/main/java/com/ciyocloud/itam/cache/
  └── 类: AssetCacheManager.java

Step 3: 实现分类缓存
  ├── Key: itam:categories
  ├── TTL: 24小时
  ├── 刷新时机: 分类增删改时
  └── 方法: List<CategoriesEntity> getCategories()

Step 4: 实现品牌缓存
  ├── Key: itam:brands
  ├── TTL: 24小时
  ├── 刷新时机: 品牌增删改时
  └── 方法: List<BrandsEntity> getBrands()

Step 5: 实现型号缓存
  ├── Key: itam:models:{categoryId}
  ├── TTL: 12小时
  ├── 刷新时机: 型号增删改时
  └── 方法: List<ModelsVO> getModelsByCategory(Long categoryId)

Step 6: 实现统计数据缓存
  ├── Key: itam:summary:assets
  ├── TTL: 5分钟
  ├── 刷新时机: 设备/配件变化时，定时任务刷新
  └── 方法: AssetsSummaryVO getAssetsSummary()

Step 7: 集成到 Service 层
  ├── CategoriesServiceImpl: 使用缓存
  ├── BrandsServiceImpl: 使用缓存
  ├── ModelsServiceImpl: 使用缓存
  └── AssetsReportServiceImpl: 使用缓存

Step 8: 测试验证
  ├── 验证缓存命中
  ├── 验证缓存刷新
  └── 验证缓存一致性
```

**涉及文件**：
- `ciyo-asset/src/main/java/com/ciyocloud/itam/cache/AssetCacheManager.java`（新建）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/CategoriesServiceImpl.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/BrandsServiceImpl.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/ModelsServiceImpl.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/AssetsReportServiceImpl.java`（修改）

**验证标准**：
- 高频查询数据从缓存获取
- 数据变更时缓存正确刷新
- 系统响应时间显著提升
- 缓存一致性得到保证

---

## 五、阶段4：深度改造与验收（2天）

### 5.1 BaseAssetService 深度化（1天）

**目标**：引入策略模式，减少子类需要实现的方法数量

**步骤**：

```
Step 1: 创建 AssetCodeStrategy 接口
  ├── 位置: ciyo-asset/src/main/java/com/ciyocloud/itam/service/strategy/
  ├── 方法:
    ├── String getCodeFieldName()
    ├── Long getCategoryId(T entity)
    ├── String getDuplicateCodeErrorMessage()
    └── AssetType getAssetType()

Step 2: 创建具体策略实现
  ├── DeviceCodeStrategy.java
  ├── AccessoriesCodeStrategy.java
  └── ModelsCodeStrategy.java (如果需要)

Step 3: 修改 BaseAssetService
  ├── 移除四个抽象方法
  ├── 添加 AssetCodeStrategy 泛型参数
  └── 通过策略获取配置

Step 4: 修改子类实现
  ├── DeviceServiceImpl: 使用 DeviceCodeStrategy
  └── AccessoriesServiceImpl: 使用 AccessoriesCodeStrategy

Step 5: 测试验证
  └── 确保编码生成、查重等功能正常
```

**涉及文件**：
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/strategy/AssetCodeStrategy.java`（新建）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/strategy/DeviceCodeStrategy.java`（新建）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/strategy/AccessoriesCodeStrategy.java`（新建）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/base/BaseAssetService.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/DeviceServiceImpl.java`（修改）
- `ciyo-asset/src/main/java/com/ciyocloud/itam/service/impl/AccessoriesServiceImpl.java`（修改）

**验证标准**：
- 子类代码更简洁
- 编码生成功能正常
- 策略可独立测试

---

### 5.2 全量测试与回归验证（1天）

**目标**：确保所有改造没有引入新问题

**步骤**：

```
Step 1: 运行所有单元测试
  ├── mvn test
  └── 确保所有测试通过

Step 2: 运行集成测试（如果有）
  ├── mvn test -Dtest=*IntegrationTest
  └── 确保集成测试通过

Step 3: 手动测试核心业务流程
  ├── 设备管理: 新增、查询、更新、删除、分配、归还、报废、恢复
  ├── 配件管理: 新增、查询、更新、删除、库存变更
  ├── 型号管理: 新增、查询、更新、删除、配件组合
  ├── 盘点管理: 创建盘点、执行盘点、查看结果
  ├── 故障管理: 上报故障、处理故障、修复故障
  ├── 维修管理: 创建维修、处理维修、完成维修
  ├── 申请管理: 提交申请、审批申请
  └── 数据中控: 查看统计数据

Step 4: 性能测试
  ├── 使用 JMeter 或 Postman 进行接口压测
  ├── 验证关键接口响应时间 < 500ms
  └── 验证缓存命中率 > 80%

Step 5: 文档更新
  ├── 更新 CONTEXT.md
  ├── 更新 API 文档（如果有）
  └── 更新部署文档（如果有）
```

**验证标准**：
- 所有测试通过
- 核心业务流程正常
- 系统性能满足要求
- 文档完整

---

## 六、Redis 使用评估

### 已有的 Redis 使用

```
当前 Redis 用途:
  ├── Sa-Token 会话管理 ✓ (已配置)
  ├── AssetCodeUtils 编号生成 ✓ (已使用)
  └── 缓存统计数据 ✗ (未使用，可添加)
```

### 是否需要额外引入 Redis？

**不需要**。Redis 已经是项目基础设施的一部分：
- `spring-boot-starter-data-redis` 已在 pom.xml 中引入
- `RedisTemplate` 和 `RedisUtils` 已配置完成
- 生产环境已配置 Redis 连接

### Redis 新增用途

建议在阶段3.3 中使用 Redis 实现以下缓存：

| 缓存项 | Key 格式 | TTL | 刷新时机 | 收益 |
|--------|----------|-----|----------|------|
| 分类列表 | itam:categories | 24h | 分类变更时 | 减少分类查询 DB 次数 |
| 品牌列表 | itam:brands | 24h | 品牌变更时 | 减少品牌查询 DB 次数 |
| 型号列表 | itam:models:{categoryId} | 12h | 型号变更时 | 减少型号查询 DB 次数 |
| 资产汇总 | itam:summary:assets | 5min | 定时刷新 | 减少统计查询 DB 次数 |
| 设备详情 | itam:device:detail:{id} | 10min | 设备变更时 | 减少设备详情查询 DB 次数 |

### 缓存一致性保障

```
方案: 主动失效 + 定时刷新
  ├── 主动失效: 数据变更时立即删除缓存
  ├── 定时刷新: 对于统计数据，定时任务重新计算并写入缓存
  └── 兜底策略: 缓存不存在时从 DB 查询并写入缓存

示例流程:
  1. 设备更新 → 删除 itam:device:detail:{id} 缓存
  2. 下次查询设备详情 → 缓存不存在 → DB 查询 → 写入缓存
  3. 后续查询 → 直接从缓存读取
```

---

## 七、风险评估与缓解措施

### 高风险项

| 风险项 | 风险等级 | 缓解措施 |
|--------|----------|----------|
| 参数校验导致接口行为变化 | 中 | 先添加校验但不启用，逐步启用 |
| SQL 优化引入数据错误 | 中 | 充分测试，对比优化前后数据 |
| 缓存不一致 | 中 | 采用主动失效策略，定时验证 |
| BaseAssetService 改造影响所有资产模块 | 高 | 先在测试环境充分验证，再上线 |

### 低风险项

| 风险项 | 风险等级 | 缓解措施 |
|--------|----------|----------|
| 全局异常处理 | 低 | 仅添加，不修改现有逻辑 |
| 索引优化 | 低 | 仅添加索引，不修改查询 |
| 代码抽取重构 | 低 | 纯重构，不修改接口 |
| 操作日志注解 | 低 | 仅添加注解，不修改逻辑 |

---

## 八、每日进度跟踪表

| 日期 | 阶段 | 任务 | 状态 | 阻塞项 |
|------|------|------|------|--------|
| Day 1 | 阶段1 | 全局异常处理 | | |
| Day 1 | 阶段1 | 参数校验规范(部分) | | |
| Day 2 | 阶段1 | 参数校验规范(剩余) | | |
| Day 2 | 阶段1 | 数据库索引优化 | | |
| Day 3 | 阶段2 | 报表查询逻辑抽取 | | |
| Day 3 | 阶段2 | AssetsReportService 跨层调用修复(部分) | | |
| Day 4 | 阶段2 | AssetsReportService 跨层调用修复(剩余) | | |
| Day 4 | 阶段2 | 操作日志注解(部分) | | |
| Day 5 | 阶段2 | 操作日志注解(剩余) | | |
| Day 5 | 阶段3 | N+1 查询改造(部分) | | |
| Day 6 | 阶段3 | N+1 查询改造(剩余) | | |
| Day 6 | 阶段3 | 分页工具统一封装 | | |
| Day 7 | 阶段3 | 缓存策略设计与实现(部分) | | |
| Day 8 | 阶段3 | 缓存策略设计与实现(剩余) | | |
| Day 8 | 阶段4 | BaseAssetService 深度化 | | |
| Day 9 | 阶段4 | 全量测试与回归验证 | | |
| Day 10 | 阶段4 | 修复测试问题，文档更新 | | |

---

## 九、完成标准

### 代码质量标准
- ✅ 无跨层调用（Service 层不直接依赖 Mapper）
- ✅ 全局异常处理覆盖所有异常类型
- ✅ 参数校验覆盖率 100%
- ✅ 关键业务操作有操作日志

### 性能标准
- ✅ 高频查询字段有索引
- ✅ N+1 查询问题全部解决
- ✅ 缓存命中率 > 80%
- ✅ 关键接口响应时间 < 500ms

### 测试标准
- ✅ 单元测试覆盖率 > 60%
- ✅ 所有单元测试通过
- ✅ 核心业务流程手动测试通过

### 文档标准
- ✅ CONTEXT.md 保持更新
- ✅ API 文档（如果有）保持更新
- ✅ 部署文档（如果有）保持更新

---

## 十、附录：工具类清单

### 新增工具类

| 类名 | 位置 | 用途 |
|------|------|------|
| GlobalExceptionHandler | itam/exception/ | 全局异常处理 |
| BusinessErrorCode | itam/exception/ | 业务错误码枚举 |
| ReportQueryHelper | itam/util/ | 报表查询辅助工具 |
| PageUtils | common/util/ | 分页工具类 |
| AssetCacheManager | itam/cache/ | 资产缓存管理 |
| AssetCodeStrategy | itam/service/strategy/ | 编码策略接口 |
| DeviceCodeStrategy | itam/service/strategy/ | 设备编码策略 |
| AccessoriesCodeStrategy | itam/service/strategy/ | 配件编码策略 |

### 已有工具类（继续使用）

| 类名 | 位置 | 用途 |
|------|------|------|
| RedisUtils | common/util/ | Redis 操作工具 |
| AssetCodeUtils | itam/util/ | 资产编号生成 |
| AssetLookupUtils | itam/util/ | 资产查找工具 |
| AssetPermissionUtils | itam/util/ | 资产权限工具 |
| QueryWrapperUtils | common/util/ | 查询条件构建 |
| Result | common/util/ | 响应结果封装 |
