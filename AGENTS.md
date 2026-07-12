# IT资产管理系统 - Agent Skills 配置

## Agent skills

### Issue tracker

Issues live in GitHub Issues (repo: songhetian/ciyo-itasset). External PRs are not a triage surface. See `docs/agents/issue-tracker.md`.

### Triage labels

Standard vocabulary: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout. The authoritative domain documentation is at `domain.md` (project root). Consumer rules for agents are at `docs/agents/domain.md`. See also `docs/adr/` for architecture decisions.

## 项目概述

CIYO IT资产管理系统是一个企业级IT资产管理平台，基于 Spring Boot + Vue3 技术栈构建，提供设备管理、配件管理、型号管理、品牌管理、盘点管理、故障维修等核心功能。

## 核心业务模块

- **设备管理**：设备列表、设备详情、设备分配、设备报废、设备升级
- **配件管理**：配件分类、配件库存、库存预警、品牌绑定
- **型号管理**：型号定义、配件组合配置
- **盘点管理**：按部门全量盘点、设备编号确认、异常标记
- **故障管理**：故障上报、故障处理、故障统计
- **维修管理**：维修申请、审批流程、维修记录
- **申请管理**：设备领用、配件申领、维修申请
- **数据中控**：设备统计、库存预警、故障统计、升级记录
- **操作日志**：所有操作记录、变更前后JSON快照
