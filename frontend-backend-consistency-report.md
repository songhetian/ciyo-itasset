# 前后端一致性检查报告

## 一、检查范围

| 层级 | 文件 | 检查内容 |
|------|------|----------|
| 数据库 | [init-refactor.sql](file:///Users/song/Projects/ciyo-itasset/sql/init-refactor.sql) | 表结构定义 |
| 后端 Entity | ciyo-asset/src/main/java/.../entity/ | 实体类字段定义 |
| 后端 VO | ciyo-asset/src/main/java/.../vo/ | 视图对象字段定义 |
| 前端 API | itasset-front/src/api/itam/ | TypeScript 接口定义 |

---

## 二、设备表 (itam_device) 检查

### 数据库字段 vs 后端 Entity

| 数据库字段 | 后端 DeviceEntity | 状态 | 问题说明 |
|------------|------------------|------|----------|
| id | id | ✅ | 一致 |
| name | name | ✅ | 一致 |
| **asset_number** | ❌ 缺失 | ⚠️ | **数据库有此字段，但 Entity 没有！** 前端使用 deviceNo |
| category_id | categoryId | ✅ | 一致 |
| model_id | modelId | ✅ | 一致 |
| **specifications** | ❌ 缺失 | ⚠️ | **数据库有此字段，但 Entity 没有！** |
| **serial_number** | serial | ⚠️ | 命名不一致，数据库是 serial_number |
| assets_status | assetsStatus | ✅ | 一致 |
| assigned_to | assignedTo | ✅ | 一致 |
| **assigned_dept** | ❌ 缺失 | ⚠️ | **数据库有此字段，但 Entity 没有！** |
| purchase_date | purchaseDate | ✅ | 一致 |
| **warranty_expiration_date** | warrantyDate | ⚠️ | 命名不一致 |
| **scrapped_date** | ❌ 缺失 | ⚠️ | **数据库有此字段，但 Entity 没有！** |
| description | description | ✅ | 一致 |
| deleted | deleted | ✅ | 一致 |

### 后端 Entity vs 前端 TypeScript

| 后端字段 | 前端 DeviceEntity | 状态 | 问题说明 |
|----------|-------------------|------|----------|
| modelId | modelId | ✅ | 一致 |
| categoryId | categoryId | ✅ | 一致 |
| serial | serial | ✅ | 一致 |
| deviceNo | deviceNo | ✅ | 一致 |
| name | name | ✅ | 一致 |
| purchaseDate | purchaseDate | ✅ | 一致 |
| warrantyDate | warrantyDate | ✅ | 一致 |
| description | description | ✅ | 一致 |
| assetsStatus | assetsStatus | ✅ | 一致 |
| assignedTo | assignedTo | ✅ | 一致 |
| ❌ 缺失 | imageUrl | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | purchaseCost | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | locationId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | supplierId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | depreciationId | ⚠️ | **前端有此字段，但后端没有！** |

---

## 三、配件表 (itam_accessories) 检查

### 数据库字段 vs 后端 Entity

| 数据库字段 | 后端 AccessoriesEntity | 状态 | 问题说明 |
|------------|------------------------|------|----------|
| id | id | ✅ | 一致 |
| name | name | ✅ | 一致 |
| asset_number | assetNumber | ✅ | 一致 |
| category_id | categoryId | ✅ | 一致 |
| **brand_id** | ❌ 缺失 | ⚠️ | **数据库有此字段，但 Entity 没有！** |
| specifications | specifications | ✅ | 一致 |
| quantity (int) | quantity (Long) | ⚠️ | **类型不一致！** 数据库是 int，Entity 是 Long |
| min_quantity (int) | minQuantity (Long) | ⚠️ | **类型不一致！** 数据库是 int，Entity 是 Long |
| **purchase_date** | ❌ 缺失 | ⚠️ | **数据库有此字段，但 Entity 没有！** |
| warranty_expiration_date | warrantyExpirationDate | ✅ | 一致 |
| serial_number | serialNumber | ✅ | 一致 |
| description | description | ✅ | 一致 |
| deleted | deleted | ✅ | 一致 |

### 后端 Entity vs 前端 TypeScript

| 后端字段 | 前端 AccessoriesEntity | 状态 | 问题说明 |
|----------|------------------------|------|----------|
| name | name | ✅ | 一致 |
| assetNumber | assetNumber | ✅ | 一致 |
| categoryId | categoryId (string) | ⚠️ | **类型不一致！** 后端是 Long，前端是 string |
| specifications | specifications | ✅ | 一致 |
| quantity | quantity (string) | ⚠️ | **类型不一致！** 后端是 Long，前端是 string |
| minQuantity | minQuantity (string) | ⚠️ | **类型不一致！** 后端是 Long，前端是 string |
| warrantyExpirationDate | warrantyExpirationDate | ✅ | 一致 |
| serialNumber | serialNumber | ✅ | 一致 |
| description | description | ✅ | 一致 |
| ❌ 缺失 | supplierId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | manufacturerId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | locationId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | depreciationId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | purchaseCost | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | orderNumber | ⚠️ | **前端有此字段，但后端没有！** |

---

## 四、型号表 (itam_models) 检查

### 数据库字段 vs 后端 Entity

| 数据库字段 | 后端 ModelsEntity | 状态 | 问题说明 |
|------------|-------------------|------|----------|
| id | id | ✅ | 一致 |
| name | name | ✅ | 一致 |
| **model_code** | modelNumber | ⚠️ | **命名不一致！** 数据库是 model_code |
| category_id | categoryId | ✅ | 一致 |
| **description** | ❌ 缺失 | ⚠️ | **数据库有此字段，但 Entity 没有！** |
| deleted | deleted | ✅ | 一致 |

### 后端 Entity vs 前端 TypeScript

| 后端字段 | 前端 ModelsEntity | 状态 | 问题说明 |
|----------|-------------------|------|----------|
| name | name | ✅ | 一致 |
| categoryId | categoryId | ✅ | 一致 |
| modelNumber | modelNumber | ✅ | 一致 |
| ❌ 缺失 | imageUrl | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | manufacturerId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | depreciationId | ⚠️ | **前端有此字段，但后端没有！** |
| ❌ 缺失 | eol | ⚠️ | **前端有此字段，但后端没有！** |

---

## 五、分配表 (itam_allocations) 检查

### 数据库字段 vs 后端 Entity

| 数据库字段 | 后端 AllocationsEntity | 状态 | 问题说明 |
|------------|------------------------|------|----------|
| id | id | ✅ | 一致 |
| asset_type | itemType (@TableField) | ✅ | 有 @TableField 映射 |
| asset_id | itemId (@TableField) | ✅ | 有 @TableField 映射 |
| owner_type | ownerType | ✅ | 一致 |
| owner_id | ownerId | ✅ | 一致 |
| quantity | quantity | ✅ | 一致 |
| **allocation_date** | assignDate (@TableField) | ✅ | 有 @TableField 映射 |
| expected_return_date | expectedReturnDate | ✅ | 一致 |
| return_date | returnDate | ✅ | 一致 |
| status | status | ✅ | 一致 |
| note | note | ✅ | 一致 |
| deleted | deleted | ✅ | 一致 |

### 后端 Entity vs 前端 TypeScript

| 后端字段 | 前端 AllocationEntity | 状态 | 问题说明 |
|----------|------------------------|------|----------|
| itemId | itemId | ✅ | 一致 |
| itemType | itemType | ✅ | 一致 |
| ownerType | ownerType | ✅ | 一致 |
| ownerId | ownerId | ✅ | 一致 |
| quantity | quantity | ✅ | 一致 |
| status | status | ✅ | 一致 |
| assignDate | assignDate | ✅ | 一致 |
| returnDate | returnDate | ✅ | 一致 |
| note | note | ✅ | 一致 |
| ❌ 缺失 | itemTypeDesc | ⚠️ | 前端期望返回类型描述 |
| ❌ 缺失 | itemName | ⚠️ | 前端期望返回资源名称 |
| ❌ 缺失 | ownerTypeDesc | ⚠️ | 前端期望返回归属类型描述 |
| ❌ 缺失 | ownerName | ⚠️ | 前端期望返回归属者名称 |
| ❌ 缺失 | statusDesc | ⚠️ | 前端期望返回状态描述 |

---

## 六、DeviceDetailVO 检查

### 后端 VO vs 前端 DeviceDetailVO

| 后端 DeviceDetailVO | 前端 DeviceDetailVO | 状态 | 问题说明 |
|---------------------|---------------------|------|----------|
| extends DeviceVO | extends DeviceEntity | ⚠️ | 继承链不一致 |
| accessories | accessories | ✅ | 一致 |
| model | model | ✅ | 一致 |
| ❌ 缺失 | licenses | ⚠️ | **前端期望许可证列表，但后端没有！** |
| ❌ 缺失 | services | ⚠️ | **前端期望服务列表，但后端没有！** |
| ❌ 缺失 | consumables | ⚠️ | **前端期望耗材列表，但后端没有！** |
| ❌ 缺失 | modelName | ⚠️ | 前端期望型号名称 |
| ❌ 缺失 | locationName | ⚠️ | 前端期望位置名称 |
| ❌ 缺失 | supplierName | ⚠️ | 前端期望供应商名称 |
| ❌ 缺失 | depreciationName | ⚠️ | 前端期望折旧名称 |
| ❌ 缺失 | assetsStatusDesc | ⚠️ | 前端期望状态描述 |
| ❌ 缺失 | assignedToName | ⚠️ | 前端期望分配人名称 |

---

## 七、问题汇总

### 严重问题（会导致调用失败）

| # | 问题 | 影响 | 位置 |
|---|------|------|------|
| 1 | DeviceEntity 缺少 `asset_number` 字段 | 资产编号无法正确读写 | [DeviceEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/DeviceEntity.java) |
| 2 | DeviceEntity 缺少 `assigned_dept` 字段 | 分配部门信息丢失 | [DeviceEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/DeviceEntity.java) |
| 3 | DeviceEntity 缺少 `scrapped_date` 字段 | 报废日期无法记录 | [DeviceEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/DeviceEntity.java) |
| 4 | AccessoriesEntity 缺少 `brand_id` 字段 | 品牌关联信息丢失 | [AccessoriesEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/AccessoriesEntity.java) |
| 5 | AccessoriesEntity 缺少 `purchase_date` 字段 | 购买日期无法记录 | [AccessoriesEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/AccessoriesEntity.java) |
| 6 | AccessoriesEntity.quantity 类型为 Long，数据库为 int | 可能导致数据截断 | [AccessoriesEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/AccessoriesEntity.java) |

### 中等问题（数据不完整，功能受影响）

| # | 问题 | 影响 | 位置 |
|---|------|------|------|
| 7 | DeviceDetailVO 缺少 licenses/services/consumables | 设备详情不完整 | [DeviceDetailVO.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/vo/DeviceDetailVO.java) |
| 8 | ModelsEntity 缺少 description | 型号描述无法记录 | [ModelsEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/ModelsEntity.java) |
| 9 | 分配列表缺少 itemName/ownerName 等描述字段 | 前端显示不完整 | [AllocationsEntity.java](file:///Users/song/Projects/ciyo-itasset/ciyo-asset/src/main/java/com/ciyocloud/itam/entity/AllocationsEntity.java) |

### 轻微问题（命名不一致，不影响功能）

| # | 问题 | 说明 |
|---|------|------|
| 10 | DeviceEntity.serial vs 数据库 serial_number | 字段名不一致 |
| 11 | DeviceEntity.warrantyDate vs 数据库 warranty_expiration_date | 字段名不一致 |
| 12 | ModelsEntity.modelNumber vs 数据库 model_code | 字段名不一致 |

---

## 八、修复建议

### 优先修复（必须）

1. **DeviceEntity** 添加缺失字段：
   - `assetNumber`（对应数据库 `asset_number`）
   - `assignedDept`（对应数据库 `assigned_dept`）
   - `scrappedDate`（对应数据库 `scrapped_date`）

2. **AccessoriesEntity** 添加缺失字段并修复类型：
   - 添加 `brandId`（对应数据库 `brand_id`）
   - 添加 `purchaseDate`（对应数据库 `purchase_date`）
   - 将 `quantity` 和 `minQuantity` 类型从 `Long` 改为 `Integer`

3. **ModelsEntity** 添加缺失字段：
   - 添加 `description`（对应数据库 `description`）

### 建议修复（提升数据完整性）

4. **DeviceDetailVO** 添加缺失字段：
   - `licenses`（许可证列表）
   - `services`（服务列表）
   - `consumables`（耗材列表）
   - `modelName`、`locationName`、`supplierName`、`depreciationName` 等描述字段

5. **分配列表 VO** 添加描述字段：
   - `itemName`、`itemTypeDesc`、`ownerName`、`ownerTypeDesc`、`statusDesc`

### 前端适配

6. **前端类型定义** 需要与后端保持一致：
   - 将 `AccessoriesEntity.categoryId` 类型从 `string` 改为 `number`
   - 将 `AccessoriesEntity.quantity` 类型从 `string` 改为 `number`

---

## 九、修复验证清单

修复完成后，运行以下验证：

```bash
# 1. 编译验证
mvn clean compile -pl ciyo-asset

# 2. 测试验证
mvn test -pl ciyo-asset

# 3. 数据库验证（确保字段对应）
# 检查 itam_device, itam_accessories, itam_models 表结构
```

---

## 十、结论

**发现 12 个不一致问题，其中 6 个严重问题、3 个中等问题、3 个轻微问题。**

主要问题集中在：
1. **数据库有但后端 Entity 缺失的字段**（如 asset_number, brand_id, assigned_dept）
2. **后端 VO 缺少前端期望的关联描述字段**（如 itemName, modelName）
3. **类型不一致**（quantity Long vs int）

建议优先修复严重问题，确保数据读写正确；然后修复中等问题，提升数据完整性。
