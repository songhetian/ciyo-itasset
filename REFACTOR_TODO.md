# 重构待完成清单

## #2 重复的CRUD生命周期钩子 — 已完成 ✅

### 已完成
- [x] 测试基础设施（pom.xml + Docker 测试环境）
- [x] 创建 BaseAssetService 抽象类
- [x] 重构 DeviceServiceImpl 继承 BaseAssetService + 测试通过
- [x] 重构 AccessoriesServiceImpl 继承 BaseAssetService + 测试通过
- [x] 重构 ConsumablesServiceImpl 继承 BaseAssetService + 测试通过
- [x] 重构 LicensesServiceImpl 继承 BaseAssetService
- [x] 删除 Dockerfile.test（改用 docker run 挂载方式）

### 测试结果
```
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### 改造收益
- 4 个 ServiceImpl 共删除约 150 行重复 CRUD 生命周期代码
- 编码生成/查重/统计同步逻辑集中到 BaseAssetService 一处
- 新增资产类型只需实现 4 个抽象方法即可获得完整 CRUD 生命周期

## #1 AllocationsServiceImpl.updateResourceStatus 上帝方法拆分 — 已完成 ✅

### 已完成
- [x] 创建 ResourceStatusHandler 接口（service.handler 包）
- [x] 实现 DeviceStatusHandler + 测试
- [x] 实现 AccessoryStatusHandler + 测试
- [x] 实现 ConsumableStatusHandler + 测试
- [x] 实现 LicenseStatusHandler + 测试
- [x] 重构 AllocationsServiceImpl 使用 handler Map 分发
- [x] 全部 10 个测试通过

### 测试结果
```
Tests run: 10, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### 改造收益
- 删除 `updateResourceStatus` 上帝方法（50 行 switch-case）
- `AllocationsServiceImpl` 不再直接依赖 5 个资产服务，改为依赖 `Map<AssetType, ResourceStatusHandler>`
- 新增资产类型只需新增一个 handler 实现，无需改 AllocationsServiceImpl
- 每个 handler 可独立测试，locality 好

## #4 AssetLookupUtils 重复查找模式 — 已完成 ✅

### 已完成
- [x] 编写 findCategoryIdByName happy path 测试
- [x] 提取泛型模板方法 findOneByName
- [x] 补充 not-found 测试 slice
- [x] 补充 blank-name 测试 slice
- [x] 重构剩余 6 个 findXxxIdByName 方法为一行委托
- [x] 全部 13 个测试通过

### 测试结果
```
Tests run: 13, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### 改造收益
- 删除约 150 行重复代码（7 个方法 × ~20 行）
- 通用模板方法 `findOneByName` 集中处理：空名检查、errorPrefix 构建、查询、null 判断、异常包装
- 每个公开方法变为一行委托，新增查找方法只需一行
- SysUser 因不继承 BaseService，保留特化模板方法 `findOneByNameWithSysUser`

## #7 Mapper.xml 重复 SQL — 已完成 ✅

### 已完成
- [x] 重构 AccessoriesMapper.xml — 抽取 selectAccessoriesVo 片段
- [x] 重构 DeviceMapper.xml — 抽取 selectDeviceVo 片段
- [x] 重构 LicensesMapper.xml — 抽取 selectLicensesVo 片段
- [x] 重构 ConsumablesMapper.xml — 抽取 selectConsumablesVo 片段
- [x] 重构 StocktakesMapper.xml — 抽取 selectStocktakesVo 片段
- [x] 重构 ModelsMapper.xml — 抽取 selectModelsVo 片段
- [x] 全部 13 个测试回归通过（AllocationsMapper 原本已是此模式，未改动）

### 测试结果
```
Tests run: 13, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### 改造收益
- 6 个 Mapper.xml 消除 selectPageVo / selectListVo 重复 SQL（每处约 10-15 行）
- 统一使用 MyBatis `<sql>` + `<include>` 模式（与 AllocationsMapper 一致）
- 修改 SQL 只需改一处，避免两处不同步

## #6 AssetsReportServiceImpl Map 值提取工具抽离 — 已完成 ✅

### 已完成
- [x] 创建公共工具类 MapUtils（ciyo-common.util）
- [x] 实现 4 个方法：getValueCaseInsensitive、getString、getLong、getBigDecimal
- [x] 编写 MapUtilsTest 单元测试（20 个测试 slice）
- [x] 重构 AssetsReportServiceImpl，删除内部 4 个 private helper
- [x] ciyo-common + ciyo-asset 全部测试通过（33 个测试）

### 测试结果
```
ciyo-common: Tests run: 20, Failures: 0, Errors: 0, Skipped: 0
ciyo-asset:  Tests run: 13, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### 改造收益
- 删除 AssetsReportServiceImpl 内部约 40 行 private helper 代码
- Map 值提取逻辑集中到公共工具类，其他 Service 也可使用
- 类型安全的取值方法，统一处理大小写不敏感查找、null 判断、类型转换

## #5 Controller 层 CRUD 样板 — 已完成 ✅

### 已完成
- [x] BaseCrudController 泛型基类（page/list/getInfo/add/update/delete 6 个默认端点）
- [x] BaseCrudControllerTest 单元测试（6 个测试）
- [x] export/importData 跳过（注解值必须是编译时常量，无法统一抽到基类）

### 测试结果
```
ciyo-asset: Tests run: 6, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### 改造收益
- 20+ 个 Controller 可继承 BaseCrudController，消除 6 个重复端点
- 统一 CRUD 接口规范，简化维护
- 子类只需实现 getService() 和 getPermissionPrefix() 两个抽象方法

## #3 AssetsMonthlyStatsService 广泛耦合解耦 — 已完成 ✅

### 已完成
- [x] 创建 AssetChangedEvent 事件类（SAVE/UPDATE/DELETE 三种变更类型）
- [x] 创建 AssetsMonthlyStatsListener 事件监听器（@Async + @EventListener）
- [x] 重构 BaseAssetService：4 个生命周期方法改为发布事件
- [x] 重构 OfferingServiceImpl / ConsumablesServiceImpl / DeviceServiceImpl：改为发布事件
- [x] 重构 5 个 Import Listener：改为发布事件
- [x] 编写 BaseAssetServiceEventTest（3 个测试）验证事件发布
- [x] 编写 AssetsMonthlyStatsListenerTest（3 个测试）验证监听处理
- [x] 更新 3 个旧测试（Device/Consumables/Accessories ServiceImplTest）验证事件发布
- [x] 全部 45 个测试通过（ciyo-common 20 + ciyo-asset 25）

### 测试结果
```
ciyo-common: Tests run: 20, Failures: 0, Errors: 0, Skipped: 0
ciyo-asset:  Tests run: 25, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### 改造收益
- 删除 12 个文件中硬编码调用 AssetsMonthlyStatsService 的代码
- BaseAssetService 4 个生命周期方法 + 5 个 ServiceImpl/Listener 全部改为事件驱动
- StatsService 的依赖从 8+ 个 ServiceImpl 缩减到 1 个 Listener
- 新增资产类型无需修改 StatsService，只需让 BaseAssetService 发布事件即可

## 重构总结

| 重构项 | 状态 | 测试数 | 说明 |
|--------|------|--------|------|
| #1 AllocationsServiceImpl 上帝方法拆分 | ✅ 完成 | 7 | Strategy 模式 + Map 分发 |
| #2 重复 CRUD 生命周期钩子 | ✅ 完成 | 3 | BaseAssetService 抽象类 |
| #4 AssetLookupUtils 重复查找模式 | ✅ 完成 | 3 | 泛型模板方法 |
| #6 AssetsReportServiceImpl Map 工具抽离 | ✅ 完成 | 20 | MapUtils 公共工具类 |
| #7 Mapper.xml 重复 SQL | ✅ 完成 | — | `<sql>` + `<include>` 片段 |
| #5 Controller CRUD 样板 | ✅ 完成 | 6 | BaseCrudController 泛型基类 |
| #3 AssetsMonthlyStatsService 广泛耦合解耦 | ✅ 完成 | 6 | Spring Event 事件驱动 |

**总测试数**：ciyo-common 20 + ciyo-asset 25 = 45
