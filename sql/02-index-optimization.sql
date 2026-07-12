-- =============================================
-- IT资产管理系统 - 索引优化脚本
-- 版本: 2.1.1
-- 说明: 添加缺失的索引以提升查询性能
-- =============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================
-- itam_device 表索引优化
-- =============================================

ALTER TABLE `itam_device` ADD INDEX IF NOT EXISTS `idx_category_status_deleted` (`category_id`, `assets_status`, `deleted`);

ALTER TABLE `itam_device` ADD INDEX IF NOT EXISTS `idx_model_deleted` (`model_id`, `deleted`);

ALTER TABLE `itam_device` ADD INDEX IF NOT EXISTS `idx_assigned_dept_deleted` (`dept_id`, `deleted`);

-- =============================================
-- itam_accessories 表索引优化
-- =============================================

ALTER TABLE `itam_accessories` ADD INDEX IF NOT EXISTS `idx_brand_deleted` (`brand_id`, `deleted`);

ALTER TABLE `itam_accessories` ADD INDEX IF NOT EXISTS `idx_category_brand_deleted` (`category_id`, `brand_id`, `deleted`);

-- =============================================
-- itam_models 表索引优化
-- =============================================

ALTER TABLE `itam_models` ADD INDEX IF NOT EXISTS `idx_category_deleted` (`category_id`, `deleted`);

-- =============================================
-- itam_allocations 表索引优化
-- =============================================

ALTER TABLE `itam_allocations` ADD INDEX IF NOT EXISTS `idx_owner_type_owner_id` (`owner_type`, `owner_id`);

ALTER TABLE `itam_allocations` ADD INDEX IF NOT EXISTS `idx_status_deleted` (`status`, `deleted`);

ALTER TABLE `itam_allocations` ADD INDEX IF NOT EXISTS `idx_asset_type_deleted` (`asset_type`, `deleted`);

-- =============================================
-- itam_fault 表索引优化
-- =============================================

ALTER TABLE `itam_fault` ADD INDEX IF NOT EXISTS `idx_reporter_deleted` (`reporter_id`, `deleted`);

ALTER TABLE `itam_fault` ADD INDEX IF NOT EXISTS `idx_report_time_deleted` (`report_time`, `deleted`);

-- =============================================
-- itam_repair 表索引优化
-- =============================================

ALTER TABLE `itam_repair` ADD INDEX IF NOT EXISTS `idx_device_status_deleted` (`device_id`, `status`, `deleted`);

ALTER TABLE `itam_repair` ADD INDEX IF NOT EXISTS `idx_repair_date_deleted` (`repair_date`, `deleted`);

-- =============================================
-- itam_inventory 表索引优化
-- =============================================

ALTER TABLE `itam_inventory` ADD INDEX IF NOT EXISTS `idx_dept_status_deleted` (`dept_id`, `status`, `deleted`);

-- =============================================
-- itam_inventory_items 表索引优化
-- =============================================

ALTER TABLE `itam_inventory_items` ADD INDEX IF NOT EXISTS `idx_inventory_deleted` (`inventory_id`, `deleted`);

ALTER TABLE `itam_inventory_items` ADD INDEX IF NOT EXISTS `idx_asset_type_deleted` (`asset_type`, `deleted`);

-- =============================================
-- itam_device_upgrades 表索引优化
-- =============================================

ALTER TABLE `itam_device_upgrades` ADD INDEX IF NOT EXISTS `idx_device_deleted` (`device_id`, `deleted`);

ALTER TABLE `itam_device_upgrades` ADD INDEX IF NOT EXISTS `idx_create_time_deleted` (`create_time`, `deleted`);

-- =============================================
-- itam_apply 表索引优化
-- =============================================

ALTER TABLE `itam_apply` ADD INDEX IF NOT EXISTS `idx_apply_type_deleted` (`apply_type`, `deleted`);

ALTER TABLE `itam_apply` ADD INDEX IF NOT EXISTS `idx_applicant_deleted` (`applicant_id`, `deleted`);

ALTER TABLE `itam_apply` ADD INDEX IF NOT EXISTS `idx_status_deleted` (`status`, `deleted`);

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================
-- 索引优化完成
-- =============================================
