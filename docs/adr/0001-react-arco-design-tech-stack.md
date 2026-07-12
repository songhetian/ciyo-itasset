# ADR-0001: 前端技术栈从 Vue3 + Element Plus 切换为 React 19 + Arco Design Pro

**日期**：2026-07-11  
**状态**：已采纳  
**决策者**：项目团队

---

## 背景

CIYO IT资产管理系统最初的技术规划基于 Vue3 + Element Plus + UnoCSS 技术栈，所有设计文档（设计系统规范、性能优化报告、CONTEXT.md）均按此技术栈编写。

在项目实施过程中，团队决定将前端技术栈切换为 React 19 + Arco Design Pro + Less，后端从 Spring Boot 切换为 Fastify + Prisma + TypeScript。项目已按新技术栈完成全部业务功能开发。

## 决策

采用 **React 19 + Arco Design Pro + Less** 作为前端技术栈，配套 **Zustand**（状态管理）和 **React Query**（数据获取）。

### 关键选择

| 维度 | 原方案 (Vue3) | 新方案 (React 19) | 理由 |
|------|---------------|-------------------|------|
| UI 组件库 | Element Plus | Arco Design Pro | Arco Pro 提供完整的企业级布局壳、设置面板、权限系统开箱即用 |
| 状态管理 | Pinia | Zustand | 轻量、无 boilerplate、TypeScript 友好 |
| 数据获取 | Axios + 手动 | React Query | 自动缓存、去重、后台刷新、乐观更新 |
| CSS 方案 | UnoCSS | Less + CSS Modules | 与 Arco Pro 主题系统一致，CSS Modules 避免样式冲突 |
| 主色 | teal #0D9488 | Arco 蓝 #165DFF | 保留 Arco 默认主色，减少主题覆盖成本 |
| 图标 | Lucide via UnoCSS | Arco 图标 + Lucide 补充 | 主图标用 Arco 自带，空状态/品牌场景用 Lucide |

## 替代方案

1. **继续用 Vue3 + Element Plus**：放弃已有 React 开发成果，不现实。
2. **React + Ant Design**：Arco Design Pro 的布局壳和设置面板更完整，开箱即用。
3. **React + TailwindCSS**：需要从零搭建企业级布局，Arco Pro 已提供完整方案。

## 后果

- **正面**：
  - React 生态成熟，团队熟悉度高
  - Arco Design Pro 提供完整的企业级布局、主题、权限方案
  - React Query 自动缓存提升用户体验
  - TypeScript 全栈类型安全
- **负面**：
  - 所有设计文档需要更新（已完成）
  - Arco 生态不如 Ant Design 庞大
  - 部分第三方组件可能需要自行封装

## 影响

- 设计系统文档（`docs/ui-visual-refresh-design-system.md`）已更新为 v2.0
- 性能优化报告（`docs/performance-optimization-report.md`）已更新
- CONTEXT.md 技术栈描述已更新
