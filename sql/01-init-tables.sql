-- =============================================
-- IT资产管理系统 - 精简版初始化脚本
-- 版本: 2.1.0
-- 说明: 精简系统表和ITAM业务表，移除冗余模块
-- =============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================
-- 系统基础表
-- =============================================

DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `dept_id` bigint DEFAULT NULL COMMENT '部门ID',
  `user_name` varchar(30) NOT NULL COMMENT '用户账号',
  `nick_name` varchar(30) NOT NULL COMMENT '用户昵称',
  `email` varchar(50) DEFAULT '' COMMENT '用户邮箱',
  `phonenumber` varchar(11) DEFAULT '' COMMENT '手机号码',
  `sex` char(1) DEFAULT '0' COMMENT '用户性别（0男 1女 2未知）',
  `avatar` varchar(100) DEFAULT '' COMMENT '头像地址',
  `password` varchar(100) DEFAULT '' COMMENT '密码',
  `status` char(1) DEFAULT '0' COMMENT '帐号状态（0正常 1停用）',
  `del_flag` char(1) DEFAULT '0' COMMENT '删除标志（0代表存在 2代表删除）',
  `login_ip` varchar(50) DEFAULT '' COMMENT '最后登录IP',
  `login_date` datetime DEFAULT NULL COMMENT '最后登录时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `extra_info` json DEFAULT NULL COMMENT '扩展信息',
  PRIMARY KEY (`id`),
  KEY `idx_dept_id` (`dept_id`),
  KEY `idx_user_name` (`user_name`)
) ENGINE=InnoDB AUTO_INCREMENT=109 DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';

INSERT INTO `sys_user` (`id`, `dept_id`, `user_name`, `nick_name`, `email`, `phonenumber`, `sex`, `password`, `status`, `del_flag`, `create_by`, `create_time`) VALUES
(1, 1, 'admin', '管理员', 'admin@ciyo.com', '13800138000', '0', 'qvksIdJGxuK/UlAOftqTmA==', '0', '0', 1, NOW());

DROP TABLE IF EXISTS `sys_dept`;
CREATE TABLE `sys_dept` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '部门ID',
  `parent_id` bigint DEFAULT '0' COMMENT '父部门ID',
  `ancestors` varchar(50) DEFAULT '' COMMENT '祖级列表',
  `dept_name` varchar(30) NOT NULL COMMENT '部门名称',
  `order_num` int DEFAULT '0' COMMENT '显示顺序',
  `leader` varchar(20) DEFAULT NULL COMMENT '负责人',
  `phone` varchar(11) DEFAULT NULL COMMENT '联系电话',
  `email` varchar(50) DEFAULT NULL COMMENT '邮箱',
  `status` char(1) DEFAULT '0' COMMENT '部门状态（0正常 1停用）',
  `del_flag` char(1) DEFAULT '0' COMMENT '删除标志（0代表存在 2代表删除）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COMMENT='部门表';

INSERT INTO `sys_dept` (`id`, `parent_id`, `ancestors`, `dept_name`, `order_num`, `leader`, `status`, `create_by`, `create_time`) VALUES
(1, 0, '0', '总部', 1, '管理员', '0', 1, NOW()),
(101, 1, '0,1', '技术中心', 1, '管理员', '0', 1, NOW()),
(102, 1, '0,1', '运营中心', 2, '管理员', '0', 1, NOW()),
(103, 101, '0,1,101', '研发部', 1, '管理员', '0', 1, NOW()),
(104, 101, '0,1,101', '市场部', 2, '管理员', '0', 1, NOW()),
(105, 101, '0,1,101', '财务部', 3, '管理员', '0', 1, NOW()),
(106, 101, '0,1,101', '行政部', 4, '管理员', '0', 1, NOW());

DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '角色ID',
  `role_name` varchar(30) NOT NULL COMMENT '角色名称',
  `role_key` varchar(100) NOT NULL COMMENT '角色权限字符串',
  `role_sort` int DEFAULT '0' COMMENT '显示顺序',
  `data_scope` char(1) DEFAULT '1' COMMENT '数据范围（1：全部数据权限 2：自定数据权限 3：本部门数据权限 4：本部门及以下数据权限）',
  `status` char(1) DEFAULT '0' COMMENT '角色状态（0正常 1停用）',
  `del_flag` char(1) DEFAULT '0' COMMENT '删除标志（0代表存在 2代表删除）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `idx_role_key` (`role_key`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COMMENT='角色信息表';

INSERT INTO `sys_role` (`id`, `role_name`, `role_key`, `role_sort`, `data_scope`, `status`, `create_by`, `create_time`) VALUES
(1, '超级管理员', 'admin', 1, '1', '0', 1, NOW());

DROP TABLE IF EXISTS `sys_user_role`;
CREATE TABLE `sys_user_role` (
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `role_id` bigint NOT NULL COMMENT '角色ID',
  PRIMARY KEY (`user_id`,`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户和角色关联表';

INSERT INTO `sys_user_role` (`user_id`, `role_id`) VALUES (1, 1);

DROP TABLE IF EXISTS `sys_menu`;
CREATE TABLE `sys_menu` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '菜单ID',
  `menu_name` varchar(50) NOT NULL COMMENT '菜单名称',
  `parent_id` bigint DEFAULT '0' COMMENT '父菜单ID',
  `order_num` int DEFAULT '0' COMMENT '显示顺序',
  `path` varchar(200) DEFAULT '' COMMENT '路由地址',
  `component` varchar(255) DEFAULT '' COMMENT '组件路径',
  `query` varchar(255) DEFAULT '' COMMENT '路由参数',
  `is_frame` char(1) DEFAULT '1' COMMENT '是否为外链（0是 1否）',
  `is_cache` char(1) DEFAULT '0' COMMENT '是否缓存（0缓存 1不缓存）',
  `menu_type` char(1) NOT NULL COMMENT '菜单类型（M目录 C菜单 F按钮）',
  `visible` char(1) DEFAULT '0' COMMENT '菜单状态（0显示 1隐藏）',
  `status` char(1) DEFAULT '0' COMMENT '菜单状态（0正常 1停用）',
  `perms` varchar(100) DEFAULT '' COMMENT '权限标识',
  `icon` varchar(100) DEFAULT '' COMMENT '菜单图标',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1353 DEFAULT CHARSET=utf8mb4 COMMENT='菜单权限表';

INSERT INTO `sys_menu` (`id`, `menu_name`, `parent_id`, `order_num`, `path`, `component`, `menu_type`, `visible`, `status`, `perms`, `icon`, `create_by`, `create_time`) VALUES
(1, '系统管理', 0, 1, 'system', 'system/index', 'M', '0', '0', '', 'ri:settings-3-line', 1, NOW()),
(2, '用户管理', 1, 1, 'user', 'system/user/index', 'C', '0', '0', 'system:user:list', 'ri:user-line', 1, NOW()),
(3, '部门管理', 1, 2, 'dept', 'system/dept/index', 'C', '0', '0', 'system:dept:list', 'ri:organization-chart', 1, NOW()),
(4, '角色管理', 1, 3, 'role', 'system/role/index', 'C', '0', '0', 'system:role:list', 'ri:shield-user-line', 1, NOW()),
(5, '菜单管理', 1, 4, 'menu', 'system/menu/index', 'C', '0', '0', 'system:menu:list', 'ri:menu-line', 1, NOW()),
(6, '资产管理', 0, 2, 'itam', 'itam/index', 'M', '0', '0', '', 'ri:briefcase-line', 1, NOW()),
(7, '设备管理', 6, 1, 'device', 'itam/device/index', 'C', '0', '0', 'itam:device:page', 'ri:computer-line', 1, NOW()),
(8, '配件管理', 6, 2, 'accessories', 'itam/accessories/index', 'C', '0', '0', 'itam:accessories:page', 'ri:cpu-line', 1, NOW()),
(9, '分类管理', 6, 3, 'categories', 'itam/device/device-category', 'C', '0', '0', 'itam:categories:page', 'ri:folder-line', 1, NOW()),
(10, '型号管理', 6, 4, 'models', 'itam/models/index', 'C', '0', '0', 'itam:models:page', 'ri:window-line', 1, NOW()),
(11, '品牌管理', 6, 5, 'brands', 'itam/accessories/accessories-category', 'C', '0', '0', 'itam:brands:page', 'ri:price-tag-3-line', 1, NOW()),
(12, '运维管理', 0, 3, 'operation', 'operation/index', 'M', '0', '0', '', 'ri:tools-line', 1, NOW()),
(13, '故障管理', 12, 1, 'fault', 'itam/faults/index', 'C', '0', '0', 'itam:fault:page', 'ri:alert-line', 1, NOW()),
(14, '维修管理', 12, 2, 'repair', 'itam/repairs/index', 'C', '0', '0', 'itam:repair:page', 'ri:hammer-line', 1, NOW()),
(15, '盘点管理', 12, 3, 'inventory', 'itam/inventory/index', 'C', '0', '0', 'itam:inventory:page', 'ri:clipboard-line', 1, NOW()),
(16, '申请管理', 0, 4, 'apply', 'itam/applications/index', 'C', '0', '0', 'itam:apply:page', 'ri:file-list-3-line', 1, NOW()),
(20, '数据中控', 0, 5, 'dashboard', 'itam/dashboard/index', 'M', '0', '0', '', 'ri:dashboard-3-line', 1, NOW());

DROP TABLE IF EXISTS `sys_role_menu`;
CREATE TABLE `sys_role_menu` (
  `role_id` bigint NOT NULL COMMENT '角色ID',
  `menu_id` bigint NOT NULL COMMENT '菜单ID',
  PRIMARY KEY (`role_id`,`menu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色和菜单关联表';

INSERT INTO `sys_role_menu` (`role_id`, `menu_id`) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9), (1, 10), (1, 11), (1, 12), (1, 13), (1, 14), (1, 15), (1, 16), (1, 20);

DROP TABLE IF EXISTS `sys_dict_type`;
CREATE TABLE `sys_dict_type` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '字典主键',
  `dict_name` varchar(100) DEFAULT '' COMMENT '字典名称',
  `dict_type` varchar(100) DEFAULT '' COMMENT '字典类型',
  `status` char(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_by` bigint DEFAULT NULL COMMENT '创建人ID',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新人ID',
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  UNIQUE KEY `dict_type` (`dict_type`)
) ENGINE=InnoDB AUTO_INCREMENT=622 DEFAULT CHARSET=utf8mb4 COMMENT='字典类型表';

INSERT INTO `sys_dict_type` (`id`, `dict_name`, `dict_type`, `status`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES 
(1, '用户性别', 'sys_user_sex', '0', NULL, NOW(), NULL, NULL, '用户性别列表'),
(2, '菜单状态', 'sys_show_hide', '0', NULL, NOW(), NULL, NULL, '菜单状态列表'),
(3, '系统开关', 'sys_normal_disable', '0', NULL, NOW(), NULL, NULL, '系统开关列表'),
(4, '任务状态', 'sys_job_status', '0', NULL, NOW(), NULL, NULL, '任务状态列表'),
(5, '任务分组', 'sys_job_group', '0', NULL, NOW(), NULL, NULL, '任务分组列表'),
(6, '系统是否', 'sys_yes_no', '0', NULL, NOW(), NULL, NULL, '系统是否列表'),
(7, '通知类型', 'sys_notice_type', '0', NULL, NOW(), NULL, NULL, '通知类型列表'),
(8, '通知状态', 'sys_notice_status', '0', NULL, NOW(), NULL, NULL, '通知状态列表'),
(9, '操作类型', 'sys_oper_type', '0', NULL, NOW(), NULL, NULL, '操作类型列表'),
(10, '系统状态', 'sys_common_status', '0', NULL, NOW(), NULL, NULL, '登录状态列表'),
(11, '资产类型', 'asset_type', '0', NULL, NOW(), 1, NULL, 'IT资产类型字典');

DROP TABLE IF EXISTS `sys_dict_data`;
CREATE TABLE `sys_dict_data` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '字典编码',
  `dict_sort` int DEFAULT '0' COMMENT '字典排序',
  `dict_label` varchar(100) DEFAULT '' COMMENT '字典标签',
  `dict_value` varchar(100) DEFAULT '' COMMENT '字典键值',
  `dict_type` varchar(100) DEFAULT '' COMMENT '字典类型',
  `css_class` varchar(100) DEFAULT NULL COMMENT '样式属性（其他样式扩展）',
  `list_class` varchar(100) DEFAULT NULL COMMENT '表格回显样式',
  `is_default` char(1) DEFAULT 'N' COMMENT '是否默认（Y是 N否）',
  `status` varchar(2) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_by` bigint DEFAULT NULL COMMENT '创建人ID',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新人ID',
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `dict_type` (`dict_type`)
) ENGINE=InnoDB AUTO_INCREMENT=3032 DEFAULT CHARSET=utf8mb4 COMMENT='字典数据表';

INSERT INTO `sys_dict_data` (`id`, `dict_sort`, `dict_label`, `dict_value`, `dict_type`, `css_class`, `list_class`, `is_default`, `status`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES 
(1, 1, '男', '0', 'sys_user_sex', '', '', 'Y', '0', NULL, NOW(), NULL, NULL, '性别男'),
(2, 2, '女', '1', 'sys_user_sex', '', '', 'N', '0', NULL, NOW(), NULL, NULL, '性别女'),
(3, 3, '未知', '2', 'sys_user_sex', '', '', 'N', '0', NULL, NOW(), NULL, NULL, '性别未知'),
(4, 1, '显示', '0', 'sys_show_hide', '', 'primary', 'Y', '0', NULL, NOW(), NULL, NULL, '显示菜单'),
(5, 2, '隐藏', '1', 'sys_show_hide', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '隐藏菜单'),
(6, 1, '正常', '0', 'sys_normal_disable', '', 'primary', 'Y', '0', NULL, NOW(), NULL, NULL, '正常状态'),
(7, 2, '停用', '1', 'sys_normal_disable', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '停用状态'),
(8, 1, '正常', '0', 'sys_job_status', '', 'primary', 'Y', '0', NULL, NOW(), NULL, NULL, '正常状态'),
(9, 2, '暂停', '1', 'sys_job_status', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '停用状态'),
(10, 1, '默认', 'DEFAULT', 'sys_job_group', '', '', 'Y', '0', NULL, NOW(), NULL, NULL, '默认分组'),
(11, 2, '系统', 'SYSTEM', 'sys_job_group', '', '', 'N', '0', NULL, NOW(), NULL, NULL, '系统分组'),
(12, 1, '是', 'Y', 'sys_yes_no', '', 'primary', 'Y', '0', NULL, NOW(), NULL, NULL, '系统默认是'),
(13, 2, '否', 'N', 'sys_yes_no', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '系统默认否'),
(14, 1, '通知', '1', 'sys_notice_type', '', 'warning', 'Y', '0', NULL, NOW(), NULL, NULL, '通知'),
(15, 2, '公告', '2', 'sys_notice_type', '', 'success', 'N', '0', NULL, NOW(), NULL, NULL, '公告'),
(16, 1, '正常', '0', 'sys_notice_status', '', 'primary', 'Y', '0', NULL, NOW(), NULL, NULL, '正常状态'),
(17, 2, '关闭', '1', 'sys_notice_status', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '关闭状态'),
(18, 1, '新增', '1', 'sys_oper_type', '', 'info', 'N', '0', NULL, NOW(), NULL, NULL, '新增操作'),
(19, 2, '修改', '2', 'sys_oper_type', '', 'info', 'N', '0', NULL, NOW(), NULL, NULL, '修改操作'),
(20, 3, '删除', '3', 'sys_oper_type', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '删除操作'),
(21, 4, '授权', '4', 'sys_oper_type', '', 'primary', 'N', '0', NULL, NOW(), NULL, NULL, '授权操作'),
(22, 5, '导出', '5', 'sys_oper_type', '', 'warning', 'N', '0', NULL, NOW(), NULL, NULL, '导出操作'),
(23, 6, '导入', '6', 'sys_oper_type', '', 'warning', 'N', '0', NULL, NOW(), NULL, NULL, '导入操作'),
(24, 7, '强退', '7', 'sys_oper_type', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '强退操作'),
(25, 8, '生成代码', '8', 'sys_oper_type', '', 'warning', 'N', '0', NULL, NOW(), NULL, NULL, '生成操作'),
(26, 9, '清空数据', '9', 'sys_oper_type', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '清空操作'),
(27, 1, '成功', '0', 'sys_common_status', '', 'primary', 'N', '0', NULL, NOW(), NULL, NULL, '正常状态'),
(28, 2, '失败', '1', 'sys_common_status', '', 'danger', 'N', '0', NULL, NOW(), NULL, NULL, '停用状态'),
(45, 10, '登录', '10', 'sys_oper_type', NULL, 'info', 'N', '0', NULL, NOW(), NULL, NULL, NULL),
(46, 1, '开启', '0', 'common_status', '', 'primary', 'N', '0', NULL, NOW(), NULL, NULL, '开启状态'),
(47, 2, '关闭', '1', 'common_status', '', 'info', 'N', '0', NULL, NOW(), NULL, NULL, '关闭状态'),
(101, 1, '设备', 'device', 'asset_type', '', 'primary', 'N', '0', NULL, NOW(), 1, NULL, 'IT设备类资产'),
(102, 2, '配件', 'accessory', 'asset_type', '', 'success', 'N', '0', NULL, NOW(), 1, NULL, '设备配件类资产');

DROP TABLE IF EXISTS `sys_config`;
CREATE TABLE `sys_config` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '参数主键',
  `config_name` varchar(100) DEFAULT '' COMMENT '参数名称',
  `config_key` varchar(100) DEFAULT '' COMMENT '参数键名',
  `config_value` varchar(500) DEFAULT '' COMMENT '参数键值',
  `config_type` char(1) DEFAULT 'N' COMMENT '系统内置（Y是 N否）',
  `create_by` bigint DEFAULT NULL COMMENT '创建人ID',
  `create_time` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新人ID',
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `config_key` (`config_key`),
  KEY `config_type` (`config_type`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COMMENT='参数配置表';

INSERT INTO `sys_config` (`id`, `config_name`, `config_key`, `config_value`, `config_type`, `create_by`, `create_time`, `update_by`, `update_time`, `remark`) VALUES 
(2, '用户管理-账号初始密码', 'sys.user.initPassword', '123456', 'Y', NULL, NOW(), NULL, NULL, '初始化密码 123456'),
(9, '开启注册账号', 'sys.account.register', 'Y', 'Y', NULL, NOW(), NULL, NULL, '是否开启注册注册账号 Y（是）N（否）'),
(10, '注册账号默认角色', 'sys.account.register.roleId', '15', 'Y', NULL, NOW(), NULL, NULL, '注册账号默认角色Id');

DROP TABLE IF EXISTS `sys_env_config`;
CREATE TABLE `sys_env_config` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '参数主键',
  `env_key` varchar(100) NOT NULL DEFAULT '' COMMENT '配置key',
  `env_value` json NOT NULL COMMENT '参数键值',
  `update_time` datetime DEFAULT NULL,
  `create_time` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `env_key` (`env_key`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COMMENT='系统环境配置表';

INSERT INTO `sys_env_config` (`id`, `env_key`, `env_value`, `update_time`, `create_time`) VALUES
(1, 'systemInfoConfig', '{"logo":"","name":"雷犀IT资产管理系统","description":"专业的企业资产管理系统","logoImg":"","favicon":"","copyright":"<p>Copyright © 2018-2026 雷犀 All Rights Reserved.</p>","webBaseUrl":"http://localhost","backgroundImage":"","allowThirdPartyLogin":false,"thirdPartyLoginTypeList":[]}', NULL, NOW()),
(2, 'fileEnvConfig', '{"ossType":"LOCAL","uploadFolder":"/data/upload","accessPathPattern":"/u/**","domain":""}', NULL, NOW());

DROP TABLE IF EXISTS `sys_file`;
CREATE TABLE `sys_file` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `origin_name` varchar(255) DEFAULT NULL COMMENT '原始文件名',
  `file_name` varchar(255) DEFAULT NULL COMMENT '存储文件名（uuid）',
  `file_path` varchar(500) DEFAULT NULL COMMENT '文件路径',
  `file_size` bigint DEFAULT NULL COMMENT '文件大小',
  `file_type` varchar(50) DEFAULT NULL COMMENT '文件类型',
  `file_ext` varchar(20) DEFAULT NULL COMMENT '文件扩展名',
  `bucket_name` varchar(100) DEFAULT NULL COMMENT '桶名称',
  `status` char(1) DEFAULT '0' COMMENT '状态（0正常 1删除）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_file_type` (`file_type`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文件存储表';

DROP TABLE IF EXISTS `sys_post`;
CREATE TABLE `sys_post` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '岗位ID',
  `post_code` varchar(64) NOT NULL COMMENT '岗位编码',
  `post_name` varchar(50) NOT NULL COMMENT '岗位名称',
  `post_sort` int DEFAULT '0' COMMENT '显示顺序',
  `level` int DEFAULT '0' COMMENT '岗位层级',
  `leader_post` int DEFAULT '0' COMMENT '领导岗位',
  `status` char(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `idx_post_code` (`post_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='岗位信息表';

DROP TABLE IF EXISTS `sys_dept_post`;
CREATE TABLE `sys_dept_post` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键Id',
  `dept_id` bigint NOT NULL COMMENT '部门Id',
  `post_id` bigint NOT NULL COMMENT '岗位Id',
  `post_show_name` varchar(255) NOT NULL COMMENT '部门岗位显示名称',
  `update_time` datetime DEFAULT NULL,
  `create_time` datetime NOT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `dept_id` (`dept_id`,`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='部门岗位关系表';

DROP TABLE IF EXISTS `sys_user_post`;
CREATE TABLE `sys_user_post` (
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `post_id` bigint NOT NULL COMMENT '岗位ID',
  PRIMARY KEY (`user_id`,`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户岗位关联表';

DROP TABLE IF EXISTS `sys_role_dept`;
CREATE TABLE `sys_role_dept` (
  `role_id` bigint NOT NULL COMMENT '角色ID',
  `dept_id` bigint NOT NULL COMMENT '部门ID',
  PRIMARY KEY (`role_id`,`dept_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色部门关联表';

DROP TABLE IF EXISTS `sys_announcement`;
CREATE TABLE `sys_announcement` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '公告ID',
  `title` varchar(255) NOT NULL COMMENT '公告标题',
  `content` text COMMENT '公告内容',
  `start_time` datetime DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `sender` varchar(64) DEFAULT NULL COMMENT '发布人',
  `priority` char(1) DEFAULT NULL COMMENT '优先级（L低，M中，H高）',
  `msg_category` char(1) DEFAULT NULL COMMENT '消息类型(1:通知公告2:系统消息)',
  `msg_type` char(1) DEFAULT NULL COMMENT '通告对象类型（USER:指定用户，ALL:全体用户）',
  `send_status` char(1) DEFAULT NULL COMMENT '发布状态（0未发布，1已发布，2已撤销）',
  `send_time` datetime DEFAULT NULL COMMENT '发布时间',
  `cancel_time` datetime DEFAULT NULL COMMENT '撤销时间',
  `del_flag` char(1) DEFAULT '0' COMMENT '删除状态（0，正常，1已删除）',
  `user_ids` varchar(500) DEFAULT NULL COMMENT '指定用户',
  `bus_type` varchar(20) DEFAULT NULL COMMENT '业务类型(email:邮件 bpm:流程 system:系统)',
  `bus_id` varchar(64) DEFAULT NULL COMMENT '业务id',
  `open_type` varchar(20) DEFAULT 'default' COMMENT '打开方式 默认：default 组件：component 路由：url',
  `open_page` varchar(255) DEFAULT NULL COMMENT '组件/路由地址',
  `msg_abstract` varchar(500) DEFAULT NULL COMMENT '摘要',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_send_status` (`send_status`),
  KEY `idx_msg_category` (`msg_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公告表';

DROP TABLE IF EXISTS `sys_announcement_send`;
CREATE TABLE `sys_announcement_send` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `announcement_id` bigint NOT NULL COMMENT '公告ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `is_read` char(1) DEFAULT '0' COMMENT '是否已读（0未读 1已读）',
  `read_time` datetime DEFAULT NULL COMMENT '阅读时间',
  PRIMARY KEY (`id`),
  KEY `idx_announcement_id` (`announcement_id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公告发送表';

DROP TABLE IF EXISTS `sys_msg`;
CREATE TABLE `sys_msg` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '消息ID',
  `msg_id` varchar(64) DEFAULT NULL COMMENT '消息唯一标识',
  `title` varchar(100) DEFAULT NULL COMMENT '消息标题',
  `content` text COMMENT '推送内容',
  `msg_params` varchar(500) DEFAULT NULL COMMENT '推送所需参数Json格式',
  `receiver` varchar(500) DEFAULT NULL COMMENT '接收人',
  `result` varchar(500) DEFAULT NULL COMMENT '推送失败原因',
  `send_num` int DEFAULT '0' COMMENT '发送次数',
  `send_status` char(1) DEFAULT '0' COMMENT '推送状态 0未推送 1推送成功 2推送失败',
  `send_time` datetime DEFAULT NULL COMMENT '推送时间',
  `type` char(1) DEFAULT NULL COMMENT '推送方式：1短信 2邮件 3微信',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `send_detail_id` bigint DEFAULT NULL COMMENT '发送详情Id',
  `ext_status` int DEFAULT NULL COMMENT '扩展状态',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_send_status` (`send_status`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';

DROP TABLE IF EXISTS `sys_msg_send_detail`;
CREATE TABLE `sys_msg_send_detail` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `msg_id` bigint NOT NULL COMMENT '消息ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `is_read` char(1) DEFAULT '0' COMMENT '是否已读（0未读 1已读）',
  `read_time` datetime DEFAULT NULL COMMENT '阅读时间',
  PRIMARY KEY (`id`),
  KEY `idx_msg_id` (`msg_id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息发送明细表';

DROP TABLE IF EXISTS `sys_msg_template`;
CREATE TABLE `sys_msg_template` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '模板ID',
  `template_name` varchar(100) NOT NULL COMMENT '模板名称',
  `template_code` varchar(100) NOT NULL COMMENT '模板编码',
  `template_content` text COMMENT '模板内容',
  `template_type` char(1) DEFAULT '1' COMMENT '模板类型（1通知 2消息）',
  `status` char(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_template_code` (`template_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息模板表';

DROP TABLE IF EXISTS `sys_custom_field`;
CREATE TABLE `sys_custom_field` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '字段主键ID',
  `form_id` bigint NOT NULL COMMENT '所属表单ID',
  `field_key` varchar(50) NOT NULL COMMENT '字段唯一键标识',
  `field_label` varchar(100) NOT NULL COMMENT '字段显示标签名称',
  `field_type` varchar(30) NOT NULL COMMENT '字段组件类型',
  `field_props` text COMMENT '字段额外属性配置(JSON格式)',
  `field_rules` text COMMENT '字段校验规则(JSON格式)',
  `field_sort` int DEFAULT '0' COMMENT '字段排序',
  `is_required` char(1) DEFAULT '0' COMMENT '是否必填',
  `is_unique` char(1) DEFAULT '0' COMMENT '是否唯一',
  `is_search` char(1) DEFAULT '0' COMMENT '是否搜索',
  `is_edit` char(1) DEFAULT '1' COMMENT '是否编辑',
  `is_show` char(1) DEFAULT '1' COMMENT '是否显示',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_form_id` (`form_id`),
  KEY `idx_field_key` (`field_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='自定义字段表';

DROP TABLE IF EXISTS `sys_custom_field_value`;
CREATE TABLE `sys_custom_field_value` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `field_id` bigint NOT NULL COMMENT '字段ID',
  `record_id` bigint NOT NULL COMMENT '记录ID',
  `field_value` varchar(2000) DEFAULT NULL COMMENT '字段值',
  PRIMARY KEY (`id`),
  KEY `idx_field_id` (`field_id`),
  KEY `idx_record_id` (`record_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='自定义字段值表';

DROP TABLE IF EXISTS `sys_custom_form`;
CREATE TABLE `sys_custom_form` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '表单ID',
  `form_name` varchar(100) NOT NULL COMMENT '表单名称',
  `form_code` varchar(100) NOT NULL COMMENT '表单编码',
  `form_type` varchar(50) DEFAULT NULL COMMENT '表单类型',
  `status` char(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_form_code` (`form_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='自定义表单表';

DROP TABLE IF EXISTS `sys_rbac_functionality`;
CREATE TABLE `sys_rbac_functionality` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '功能ID',
  `func_name` varchar(100) NOT NULL COMMENT '功能名称',
  `func_code` varchar(100) NOT NULL COMMENT '功能编码',
  `parent_id` bigint DEFAULT '0' COMMENT '父功能ID',
  `sort` int DEFAULT '0' COMMENT '排序',
  `status` char(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_func_code` (`func_code`),
  KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='功能权限表';

DROP TABLE IF EXISTS `sys_logininfor`;
CREATE TABLE `sys_logininfor` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '访问ID',
  `user_name` varchar(50) DEFAULT '' COMMENT '用户账号',
  `ipaddr` varchar(50) DEFAULT '' COMMENT '登录IP地址',
  `login_location` varchar(255) DEFAULT '' COMMENT '登录地点',
  `browser` varchar(50) DEFAULT '' COMMENT '浏览器类型',
  `os` varchar(50) DEFAULT '' COMMENT '操作系统',
  `status` char(1) DEFAULT '0' COMMENT '登录状态（0成功 1失败）',
  `msg` varchar(255) DEFAULT '' COMMENT '提示信息',
  `login_time` datetime DEFAULT NULL COMMENT '访问时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_name` (`user_name`),
  KEY `idx_login_time` (`login_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统访问记录';

DROP TABLE IF EXISTS `sys_oper_log`;
CREATE TABLE `sys_oper_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '日志主键',
  `title` varchar(50) DEFAULT '' COMMENT '模块标题',
  `business_type` int DEFAULT '0' COMMENT '业务类型（0其他 1新增 2修改 3删除）',
  `method` varchar(100) DEFAULT '' COMMENT '方法名称',
  `request_method` varchar(10) DEFAULT '' COMMENT '请求方式',
  `operator_type` int DEFAULT '0' COMMENT '操作类别（0其他 1后台用户 2手机端用户）',
  `oper_name` varchar(50) DEFAULT '' COMMENT '操作人员',
  `dept_name` varchar(50) DEFAULT '' COMMENT '部门名称',
  `oper_url` varchar(255) DEFAULT '' COMMENT '请求URL',
  `oper_ip` varchar(50) DEFAULT '' COMMENT '操作IP',
  `oper_location` varchar(255) DEFAULT '' COMMENT '操作地点',
  `oper_param` varchar(2000) DEFAULT '' COMMENT '请求参数',
  `json_result` varchar(2000) DEFAULT '' COMMENT '返回参数',
  `status` int DEFAULT '0' COMMENT '操作状态（0正常 1异常）',
  `error_msg` varchar(2000) DEFAULT '' COMMENT '错误消息',
  `oper_time` datetime DEFAULT NULL COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_oper_time` (`oper_time`),
  KEY `idx_oper_name` (`oper_name`),
  KEY `idx_business_type` (`business_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志记录';

DROP TABLE IF EXISTS `sys_job`;
CREATE TABLE `sys_job` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '任务ID',
  `job_name` varchar(64) NOT NULL DEFAULT '' COMMENT '任务名称',
  `job_group` varchar(64) NOT NULL DEFAULT 'DEFAULT' COMMENT '任务组名',
  `invoke_target` varchar(500) NOT NULL COMMENT '调用目标字符串',
  `cron_expression` varchar(255) DEFAULT '' COMMENT 'cron执行表达式',
  `misfire_policy` varchar(20) DEFAULT '3' COMMENT '计划执行错误策略',
  `concurrent` tinyint(1) DEFAULT '1' COMMENT '是否并发执行（0允许 1禁止）',
  `status` tinyint(1) DEFAULT '0' COMMENT '状态（0正常 1暂停）',
  `start_time` datetime DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人ID',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新人ID',
  `update_time` datetime DEFAULT NULL,
  `remark` varchar(500) DEFAULT '' COMMENT '备注信息',
  PRIMARY KEY (`id`,`job_name`,`job_group`)
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COMMENT='定时任务调度表';

DROP TABLE IF EXISTS `sys_job_log`;
CREATE TABLE `sys_job_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '任务日志ID',
  `job_name` varchar(64) NOT NULL COMMENT '任务名称',
  `job_group` varchar(64) NOT NULL COMMENT '任务组名',
  `invoke_target` varchar(500) NOT NULL COMMENT '调用目标字符串',
  `job_message` varchar(500) DEFAULT '' COMMENT '日志信息',
  `status` char(1) DEFAULT '0' COMMENT '执行状态（0正常 1失败）',
  `exception_info` varchar(2000) DEFAULT '' COMMENT '异常信息',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_job_name` (`job_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='定时任务调度日志表';

DROP TABLE IF EXISTS `sys_notice`;
CREATE TABLE `sys_notice` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '公告ID',
  `notice_title` varchar(50) NOT NULL COMMENT '公告标题',
  `notice_type` char(1) DEFAULT '1' COMMENT '公告类型（1通知 2公告）',
  `notice_content` text COMMENT '公告内容',
  `status` char(1) DEFAULT '0' COMMENT '状态（0正常 1关闭）',
  `create_by` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_by` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_notice_type` (`notice_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知公告表';

-- =============================================
-- ITAM 业务表
-- =============================================

DROP TABLE IF EXISTS `itam_categories`;
CREATE TABLE `itam_categories` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(255) NOT NULL COMMENT '分类名称',
  `code` varchar(50) DEFAULT NULL COMMENT '分类编码',
  `parent_id` bigint DEFAULT NULL COMMENT '父分类ID',
  `category_type` varchar(50) NOT NULL COMMENT '分类类型 (DEVICE/ACCESSORY)',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_category_type` (`category_type`),
  KEY `idx_parent` (`parent_id`),
  KEY `idx_code` (`code`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资产分类表';

INSERT INTO `itam_categories` (`id`, `name`, `code`, `parent_id`, `category_type`, `deleted`, `create_time`, `create_by`) VALUES
(1, '办公设备', 'OFFICE', NULL, 'device', 0, NOW(), 1),
(2, '服务器', 'SERVER', NULL, 'device', 0, NOW(), 1),
(3, '网络设备', 'NETWORK', NULL, 'device', 0, NOW(), 1),
(4, '其他设备', 'DEVICE_OTHER', NULL, 'device', 0, NOW(), 1),
(100, '硬件配件', 'HARDWARE', NULL, 'accessory', 0, NOW(), 1),
(101, '软件配件', 'SOFTWARE', NULL, 'accessory', 0, NOW(), 1),
(110, 'CPU', 'CPU', 100, 'accessory', 0, NOW(), 1),
(111, '内存', 'RAM', 100, 'accessory', 0, NOW(), 1),
(112, '硬盘', 'HDD', 100, 'accessory', 0, NOW(), 1),
(113, '主板', 'MOTHERBOARD', 100, 'accessory', 0, NOW(), 1),
(114, '显卡', 'GPU', 100, 'accessory', 0, NOW(), 1),
(115, '键盘', 'KB', 100, 'accessory', 0, NOW(), 1),
(116, '鼠标', 'MOUSE', 100, 'accessory', 0, NOW(), 1),
(117, '显示器', 'MONITOR', 100, 'accessory', 0, NOW(), 1),
(118, '其他硬件', 'HARDWARE_OTHER', 100, 'accessory', 0, NOW(), 1),
(120, '操作系统', 'OS', 101, 'accessory', 0, NOW(), 1),
(121, 'Office软件', 'OFFICE', 101, 'accessory', 0, NOW(), 1),
(122, '专业软件', 'PROFESSIONAL', 101, 'accessory', 0, NOW(), 1),
(123, '其他软件', 'SOFTWARE_OTHER', 101, 'accessory', 0, NOW(), 1);

DROP TABLE IF EXISTS `itam_brands`;
CREATE TABLE `itam_brands` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(255) NOT NULL COMMENT '品牌名称',
  `description` varchar(500) DEFAULT NULL COMMENT '品牌描述',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='品牌表';

INSERT INTO `itam_brands` (`id`, `name`, `description`, `deleted`, `create_time`, `create_by`) VALUES
(1, '戴尔', 'Dell', 0, NOW(), 1),
(2, '惠普', 'HP', 0, NOW(), 1),
(3, '联想', 'Lenovo', 0, NOW(), 1),
(4, '华硕', 'ASUS', 0, NOW(), 1),
(5, '金士顿', 'Kingston', 0, NOW(), 1),
(6, '三星', 'Samsung', 0, NOW(), 1),
(7, '希捷', 'Seagate', 0, NOW(), 1),
(8, '西部数据', 'WD', 0, NOW(), 1);

DROP TABLE IF EXISTS `itam_accessory_brands`;
CREATE TABLE `itam_accessory_brands` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `accessory_id` bigint NOT NULL COMMENT '配件ID',
  `brand_id` bigint NOT NULL COMMENT '品牌ID',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_accessory_brand` (`accessory_id`, `brand_id`),
  KEY `idx_accessory` (`accessory_id`),
  KEY `idx_brand` (`brand_id`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='配件品牌关联表';

DROP TABLE IF EXISTS `itam_accessories`;
CREATE TABLE `itam_accessories` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `name` varchar(255) NOT NULL COMMENT '配件名称',
  `asset_number` varchar(255) DEFAULT NULL COMMENT '配件编号',
  `category_id` bigint NOT NULL COMMENT '分类 ID',
  `specifications` varchar(255) DEFAULT NULL COMMENT '规格',
  `quantity` int NOT NULL COMMENT '数量',
  `min_quantity` int DEFAULT NULL COMMENT '最小库存预警',
  `warranty_expiration_date` date DEFAULT NULL COMMENT '过保日期',
  `serial_number` varchar(255) DEFAULT NULL COMMENT '配件序列号',
  `description` text COMMENT '描述',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`),
  KEY `idx_category` (`category_id`),
  KEY `idx_asset_number` (`asset_number`),
  KEY `idx_deleted` (`deleted`),
  KEY `idx_category_deleted` (`category_id`,`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='配件表';

DROP TABLE IF EXISTS `itam_models`;
CREATE TABLE `itam_models` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(255) NOT NULL COMMENT '型号名称',
  `model_number` varchar(100) DEFAULT NULL COMMENT '型号编码',
  `category_id` bigint NOT NULL COMMENT '设备分类ID',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`),
  KEY `idx_category` (`category_id`),
  KEY `idx_model_number` (`model_number`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='型号表';

INSERT INTO `itam_models` (`id`, `name`, `model_number`, `category_id`, `deleted`, `create_time`, `create_by`) VALUES
(1, '办公电脑标准版', 'PC-STD-001', 1, 0, NOW(), 1),
(2, '办公电脑高配版', 'PC-HIGH-001', 1, 0, NOW(), 1),
(3, '激光打印机', 'PRINTER-LASER-001', 1, 0, NOW(), 1);

DROP TABLE IF EXISTS `itam_model_accessories`;
CREATE TABLE `itam_model_accessories` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `model_id` bigint NOT NULL COMMENT '型号ID',
  `accessory_id` bigint NOT NULL COMMENT '配件ID',
  `quantity` int NOT NULL DEFAULT '1' COMMENT '配件数量',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_model_accessory` (`model_id`, `accessory_id`),
  KEY `idx_model` (`model_id`),
  KEY `idx_accessory` (`accessory_id`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='型号配件关联表';

DROP TABLE IF EXISTS `itam_device`;
CREATE TABLE `itam_device` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(255) NOT NULL COMMENT '设备名称',
  `device_no` varchar(255) NOT NULL COMMENT '设备编号/资产编号',
  `category_id` bigint NOT NULL COMMENT '分类 ID',
  `model_id` bigint DEFAULT NULL COMMENT '型号 ID',
  `serial_number` varchar(255) DEFAULT NULL COMMENT '设备序列号',
  `assets_status` varchar(50) NOT NULL DEFAULT 'in_stock' COMMENT '设备状态',
  `assigned_to` bigint DEFAULT NULL COMMENT '分配人ID',
  `dept_id` bigint DEFAULT NULL COMMENT '部门ID',
  `purchase_date` date DEFAULT NULL COMMENT '购买日期',
  `warranty_date` date DEFAULT NULL COMMENT '过保日期',
  `description` text COMMENT '描述',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`),
  KEY `idx_category` (`category_id`),
  KEY `idx_model` (`model_id`),
  KEY `idx_status` (`assets_status`),
  UNIQUE KEY `uk_device_no` (`device_no`),
  KEY `idx_assigned_to` (`assigned_to`),
  KEY `idx_dept_id` (`dept_id`),
  KEY `idx_deleted` (`deleted`),
  KEY `idx_status_deleted` (`assets_status`,`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备表';

DROP TABLE IF EXISTS `itam_device_accessories`;
CREATE TABLE `itam_device_accessories` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `device_id` bigint NOT NULL COMMENT '设备ID',
  `accessory_id` bigint NOT NULL COMMENT '配件ID',
  `quantity` int NOT NULL DEFAULT '1' COMMENT '数量',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_device_accessory` (`device_id`, `accessory_id`),
  KEY `idx_device` (`device_id`),
  KEY `idx_accessory` (`accessory_id`),
  KEY `idx_deleted` (`deleted`),
  KEY `idx_device_deleted` (`device_id`,`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备配件清单表';

DROP TABLE IF EXISTS `itam_device_upgrades`;
CREATE TABLE `itam_device_upgrades` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `device_id` bigint NOT NULL COMMENT '设备ID',
  `accessory_id` bigint NOT NULL COMMENT '配件ID',
  `operation_type` varchar(50) NOT NULL COMMENT '操作类型',
  `original_accessory_id` bigint DEFAULT NULL COMMENT '原配件ID',
  `quantity` int NOT NULL DEFAULT '1' COMMENT '数量',
  `note` varchar(255) DEFAULT NULL COMMENT '备注',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '操作人ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_device` (`device_id`),
  KEY `idx_accessory` (`accessory_id`),
  KEY `idx_operation` (`operation_type`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备升级记录表';

DROP TABLE IF EXISTS `itam_allocations`;
CREATE TABLE `itam_allocations` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `asset_id` bigint NOT NULL COMMENT '资产ID',
  `asset_type` varchar(50) NOT NULL COMMENT '资产类型',
  `owner_id` bigint DEFAULT NULL COMMENT '分配对象ID',
  `owner_type` varchar(50) NOT NULL COMMENT '分配对象类型',
  `quantity` int NOT NULL DEFAULT '1' COMMENT '分配数量',
  `allocation_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '分配时间',
  `expected_return_date` datetime DEFAULT NULL COMMENT '预计归还时间',
  `return_date` datetime DEFAULT NULL COMMENT '实际归还时间',
  `status` varchar(50) NOT NULL DEFAULT 'active' COMMENT '分配状态',
  `note` varchar(255) DEFAULT NULL COMMENT '备注',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '操作人ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_asset` (`asset_id`),
  KEY `idx_asset_type` (`asset_type`),
  KEY `idx_owner` (`owner_id`),
  KEY `idx_status` (`status`),
  KEY `idx_deleted` (`deleted`),
  KEY `idx_asset_id_type` (`asset_id`,`asset_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资产分配表';

DROP TABLE IF EXISTS `itam_inventory`;
CREATE TABLE `itam_inventory` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_no` varchar(100) NOT NULL COMMENT '盘点任务编号',
  `name` varchar(100) NOT NULL COMMENT '盘点任务名称',
  `dept_id` bigint DEFAULT NULL COMMENT '盘点部门ID',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人ID',
  `status` varchar(50) NOT NULL DEFAULT 'pending' COMMENT '盘点状态',
  `inventory_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '盘点日期',
  `complete_time` datetime DEFAULT NULL COMMENT '完成时间',
  `note` varchar(255) DEFAULT NULL COMMENT '备注',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_inventory_task_no` (`task_no`),
  KEY `idx_dept` (`dept_id`),
  KEY `idx_status` (`status`),
  KEY `idx_inventory_date` (`inventory_date`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='盘点任务表';

DROP TABLE IF EXISTS `itam_inventory_items`;
CREATE TABLE `itam_inventory_items` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `inventory_id` bigint NOT NULL COMMENT '盘点任务ID',
  `device_id` bigint NOT NULL COMMENT '设备ID',
  `result` varchar(50) NOT NULL DEFAULT 'pending' COMMENT '盘点结果(pending/normal/shortage/surplus)',
  `check_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '盘点时间',
  `checker_id` bigint DEFAULT NULL COMMENT '盘点人ID',
  `note` varchar(255) DEFAULT NULL COMMENT '备注',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '操作人ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_inventory` (`inventory_id`),
  KEY `idx_device` (`device_id`),
  KEY `idx_result` (`result`),
  KEY `idx_check_time` (`check_time`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='盘点明细表';

DROP TABLE IF EXISTS `itam_fault`;
CREATE TABLE `itam_fault` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `fault_no` varchar(100) NOT NULL COMMENT '故障单号',
  `asset_type` varchar(50) DEFAULT NULL COMMENT '资产类型',
  `asset_id` bigint DEFAULT NULL COMMENT '资产ID',
  `device_id` bigint NOT NULL COMMENT '设备ID',
  `fault_type` varchar(50) NOT NULL COMMENT '故障类型',
  `failure_name` varchar(255) DEFAULT NULL COMMENT '故障名称',
  `failure_date` varchar(50) DEFAULT NULL COMMENT '故障日期',
  `fault_description` text COMMENT '故障描述',
  `report_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上报时间',
  `reporter_id` bigint DEFAULT NULL COMMENT '上报人ID',
  `status` varchar(50) NOT NULL DEFAULT 'reported' COMMENT '故障状态',
  `resolve_time` datetime DEFAULT NULL COMMENT '解决时间',
  `resolved_by` bigint DEFAULT NULL COMMENT '解决人ID',
  `resolve_description` text COMMENT '解决描述',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_fault_no` (`fault_no`),
  KEY `idx_device` (`device_id`),
  KEY `idx_status` (`status`),
  KEY `idx_report_time` (`report_time`),
  KEY `idx_device_status` (`device_id`,`status`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='故障记录表';

DROP TABLE IF EXISTS `itam_repair`;
CREATE TABLE `itam_repair` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `repair_no` varchar(100) NOT NULL COMMENT '维修单号',
  `device_id` bigint NOT NULL COMMENT '设备ID',
  `fault_id` bigint DEFAULT NULL COMMENT '关联故障ID',
  `repair_type` varchar(50) NOT NULL COMMENT '维修类型',
  `applicant_id` bigint NOT NULL COMMENT '申请人ID',
  `repair_description` text COMMENT '维修描述',
  `repair_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '维修时间',
  `repairer_id` bigint DEFAULT NULL COMMENT '维修人ID',
  `status` varchar(50) NOT NULL DEFAULT 'pending' COMMENT '维修状态',
  `repair_cost` decimal(18,2) DEFAULT NULL COMMENT '维修费用',
  `result_desc` varchar(500) DEFAULT NULL COMMENT '维修结果说明',
  `complete_time` datetime DEFAULT NULL COMMENT '完成时间',
  `note` varchar(255) DEFAULT NULL COMMENT '备注',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_repair_no` (`repair_no`),
  KEY `idx_device` (`device_id`),
  KEY `idx_fault` (`fault_id`),
  KEY `idx_applicant` (`applicant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_repair_date` (`repair_date`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='维修记录表';

DROP TABLE IF EXISTS `itam_apply`;
CREATE TABLE `itam_apply` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `apply_no` varchar(100) NOT NULL COMMENT '申请单号',
  `apply_type` varchar(50) NOT NULL COMMENT '申请类型',
  `asset_id` bigint DEFAULT NULL COMMENT '资产ID',
  `asset_type` varchar(50) DEFAULT NULL COMMENT '资产类型',
  `applicant_id` bigint NOT NULL COMMENT '申请人ID',
  `applicant_dept_id` bigint DEFAULT NULL COMMENT '申请部门ID',
  `description` text COMMENT '申请描述',
  `quantity` int DEFAULT '1' COMMENT '数量',
  `status` varchar(50) NOT NULL DEFAULT 'pending' COMMENT '审批状态',
  `approver_id` bigint DEFAULT NULL COMMENT '审批人ID',
  `approval_time` datetime DEFAULT NULL COMMENT '审批时间',
  `approval_note` varchar(255) DEFAULT NULL COMMENT '审批备注',
  `deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '逻辑删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL,
  `create_by` bigint DEFAULT NULL COMMENT '创建者ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_apply_no` (`apply_no`),
  KEY `idx_applicant` (`applicant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_apply_type` (`apply_type`),
  KEY `idx_asset` (`asset_id`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='申请记录表';

-- ============================================================
-- 业务测试数据 - 设备 (用于支撑申请/故障/维修/盘点的测试数据)
-- ============================================================
INSERT INTO `itam_device` (`id`, `name`, `device_no`, `category_id`, `model_id`, `serial_number`, `assets_status`, `assigned_to`, `dept_id`, `purchase_date`, `warranty_date`, `description`, `deleted`, `create_time`, `create_by`) VALUES
(1, '研发部台式机-01', 'DEV-20260707-AAA-0001', 1, 1, 'SN-DEV-0001', 'using', 1, 103, '2024-01-15', '2027-01-15', '研发部张三使用', 0, NOW(), 1),
(2, '研发部台式机-02', 'DEV-20260707-AAA-0002', 1, 1, 'SN-DEV-0002', 'using', 1, 103, '2024-02-10', '2027-02-10', '研发部李四使用', 0, NOW(), 1),
(3, '市场部笔记本-01', 'DEV-20260707-AAA-0003', 1, 2, 'SN-DEV-0003', 'using', 1, 104, '2024-03-05', '2027-03-05', '市场部王五使用', 0, NOW(), 1),
(4, '财务部台式机-01', 'DEV-20260707-AAA-0004', 1, 1, 'SN-DEV-0004', 'in_stock', NULL, 105, '2024-04-12', '2027-04-12', '备用机', 0, NOW(), 1),
(5, '行政部打印机-01', 'DEV-20260707-AAA-0005', 1, 3, 'SN-DEV-0005', 'in_stock', NULL, 106, '2024-05-20', '2027-05-20', '公共打印机', 0, NOW(), 1);

-- ============================================================
-- 业务测试数据 - 申请单
-- ============================================================
INSERT INTO `itam_apply` (`id`, `apply_no`, `apply_type`, `asset_id`, `asset_type`, `applicant_id`, `applicant_dept_id`, `description`, `quantity`, `status`, `approver_id`, `approval_time`, `approval_note`, `deleted`, `create_time`, `create_by`) VALUES
(1, 'REQ-20260707-AAA-0001', 'device', 4, 'device', 1, 103, '申请领取财务部备用机', 1, 'pending', NULL, NULL, NULL, 0, NOW(), 1),
(2, 'REQ-20260707-AAA-0002', 'accessory', NULL, 'accessory', 1, 103, '申请领用鼠标和键盘', 2, 'approved', 1, NOW(), '同意领用', 0, NOW(), 1),
(3, 'REQ-20260707-AAA-0003', 'repair', 1, 'device', 1, 103, '台式机无法开机', 1, 'approved', 1, NOW(), '已批准维修', 0, NOW(), 1),
(4, 'REQ-20260707-AAA-0004', 'device', 5, 'device', 1, 103, '申请使用公共打印机', 1, 'rejected', 1, NOW(), '打印机为公共设备不需要申请', 0, NOW(), 1),
(5, 'REQ-20260707-AAA-0005', 'accessory', NULL, 'accessory', 1, 104, '市场部申请领用显示器', 1, 'completed', 1, NOW(), '已发放', 0, NOW(), 1);

-- ============================================================
-- 业务测试数据 - 故障单
-- ============================================================
INSERT INTO `itam_fault` (`id`, `fault_no`, `device_id`, `fault_type`, `fault_description`, `report_time`, `reporter_id`, `status`, `resolve_time`, `resolved_by`, `resolve_description`, `deleted`, `create_time`, `create_by`) VALUES
(1, 'FLT-20260707-AAA-0001', 1, 'HARDWARE', '台式机无法开机，按电源键无反应', NOW(), 1, 'reported', NULL, NULL, NULL, 0, NOW(), 1),
(2, 'FLT-20260707-AAA-0002', 2, 'SOFTWARE', '系统蓝屏，频繁死机', NOW(), 1, 'processing', NULL, NULL, NULL, 0, NOW(), 1),
(3, 'FLT-20260707-AAA-0003', 3, 'NETWORK', '笔记本无法连接公司WiFi', NOW(), 1, 'resolved', NOW(), 1, '已重装无线网卡驱动', 0, NOW(), 1),
(4, 'FLT-20260707-AAA-0004', 5, 'HARDWARE', '打印机卡纸严重', NOW(), 1, 'closed', NOW(), 1, '已清理纸槽，更换搓纸轮', 0, NOW(), 1);

-- ============================================================
-- 业务测试数据 - 维修单
-- ============================================================
INSERT INTO `itam_repair` (`id`, `repair_no`, `device_id`, `fault_id`, `repair_type`, `applicant_id`, `repair_description`, `repair_date`, `repairer_id`, `status`, `repair_cost`, `result_desc`, `complete_time`, `note`, `deleted`, `create_time`, `create_by`) VALUES
(1, 'MRP-20260707-AAA-0001', 1, 1, 'HARDWARE', 1, '更换电源模块', NOW(), 1, 'pending', NULL, NULL, NULL, '已联系供应商', 0, NOW(), 1),
(2, 'MRP-20260707-AAA-0002', 2, 2, 'SOFTWARE', 1, '重装操作系统', NOW(), 1, 'in_progress', NULL, NULL, NULL, '正在备份数据', 0, NOW(), 1),
(3, 'MRP-20260707-AAA-0003', 3, 3, 'NETWORK', 1, '重装无线网卡驱动', NOW(), 1, 'completed', 50.00, '问题已解决', NOW(), '已完成', 0, NOW(), 1),
(4, 'MRP-20260707-AAA-0004', 5, 4, 'HARDWARE', 1, '清理纸槽更换搓纸轮', NOW(), 1, 'completed', 80.00, '打印机恢复正常', NOW(), '已修复', 0, NOW(), 1);

-- ============================================================
-- 业务测试数据 - 盘点任务
-- ============================================================
INSERT INTO `itam_inventory` (`id`, `task_no`, `name`, `dept_id`, `creator_id`, `status`, `inventory_date`, `complete_time`, `note`, `deleted`, `create_time`, `create_by`) VALUES
(1, 'STK-20260707-AAA-0001', '研发部2026Q3设备盘点', 103, 1, 'completed', '2026-07-01 09:00:00', '2026-07-02 18:00:00', '研发部盘点任务', 0, NOW(), 1),
(2, 'STK-20260707-AAA-0002', '市场部2026Q3设备盘点', 104, 1, 'in_progress', '2026-07-05 09:00:00', NULL, '市场部盘点任务', 0, NOW(), 1),
(3, 'STK-20260707-AAA-0003', '财务部2026Q3设备盘点', 105, 1, 'pending', '2026-07-15 09:00:00', NULL, '财务部盘点任务待开始', 0, NOW(), 1);

-- ============================================================
-- 业务测试数据 - 盘点明细
-- ============================================================
INSERT INTO `itam_inventory_items` (`id`, `inventory_id`, `device_id`, `result`, `check_time`, `checker_id`, `note`, `deleted`, `create_time`, `create_by`) VALUES
(1, 1, 1, 'normal', '2026-07-01 10:00:00', 1, '设备正常', 0, NOW(), 1),
(2, 1, 2, 'normal', '2026-07-01 10:30:00', 1, '设备正常', 0, NOW(), 1),
(3, 1, 4, 'shortage', '2026-07-01 11:00:00', 1, '未在研发部发现该设备', 0, NOW(), 1),
(4, 2, 3, 'normal', '2026-07-05 14:00:00', 1, '市场部笔记本盘点正常', 0, NOW(), 1);

SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- ITAM 操作日志表
-- ================================================================
DROP TABLE IF EXISTS `itam_operation_logs`;
CREATE TABLE `itam_operation_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `operator_id` int DEFAULT NULL COMMENT '操作人ID',
  `operator_name` varchar(100) NOT NULL DEFAULT '' COMMENT '操作人姓名',
  `operation_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  `operation_type` varchar(50) NOT NULL DEFAULT '' COMMENT '操作类型',
  `entity_type` varchar(50) NOT NULL DEFAULT '' COMMENT '实体类型',
  `entity_id` int DEFAULT NULL COMMENT '实体ID',
  `before_data` text COMMENT '变更前数据',
  `after_data` text COMMENT '变更后数据',
  `ip_address` varchar(50) DEFAULT NULL COMMENT 'IP地址',
  `deleted` tinyint(1) NOT NULL DEFAULT 0 COMMENT '软删除',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  `create_by` int DEFAULT NULL COMMENT '创建者ID',
  `update_by` int DEFAULT NULL COMMENT '更新者ID',
  PRIMARY KEY (`id`),
  KEY `idx_operator` (`operator_id`),
  KEY `idx_operation_type` (`operation_type`),
  KEY `idx_entity` (`entity_type`, `entity_id`),
  KEY `idx_operation_time` (`operation_time`),
  KEY `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ITAM操作日志';
