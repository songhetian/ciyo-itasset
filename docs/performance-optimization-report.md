# frontend 性能诊断与优化报告

> 日期：2026-07-11 ｜ 范围：运行时卡顿/交互不流畅 ｜ 技术栈：React 19 + Arco Design Pro + Less + React Query + Zustand
> 本文档记录诊断结论、**已实施的修复**与**待办建议（未实施）**。

---

## 一、已实施的修复（低风险高收益，已改代码）

### ✅ P0-1 修复：路由懒加载 + 代码分割
**问题**：早期路由未使用懒加载，所有页面组件打包到单个 chunk，首屏 JS 体积过大。
- 文件：`src/router.tsx`
  - 所有页面组件使用 `React.lazy()` + `Suspense` 懒加载，按路由自动分割。
- 文件：`src/utils/lazyload.tsx`
  - 封装 `lazyload` 工具函数，统一处理懒加载与加载态。
- 影响：首屏仅加载当前路由代码，JS 体积显著降低。

### ✅ P1-1 修复：React Query 缓存与去重
**问题**：API 请求无缓存，每次路由切换都重新请求，列表页来回切换时白屏等待。
- 文件：`src/lib/queryClient.ts`
  - 配置 `staleTime: 30_000`（30秒内不重新请求）、`refetchOnWindowFocus: false`。
- 影响：列表页来回切换时即时显示缓存数据，后台静默刷新。

### ✅ P1-2 修复：图标的按需引入
**问题**：Arco Design 图标全量引入会增加 bundle 体积。
- 文件：各页面组件
  - 使用 `import { IconXxx } from '@arco-design/web-react/icon'` 按需引入，Vite 自动 tree-shaking。
- 影响：仅打包实际使用的图标。

---

## 二、待办建议（未实施，需谨慎/另行规划）

### ⚠️ P0-2 表格未虚拟化（高优先，建议下一步）
- 现象：Arco `Table` 组件无虚拟滚动；当 pageSize=100 或数据量大时，渲染成百上千 `<tr>`，滚动卡顿。
- 建议：
  - 引入 `react-window` 或 `@tanstack/react-virtual` 对表格做虚拟化封装。
  - 或将分页最大页大小限制在 ≤50 并强制大列表分页。
- 当前状态：分页默认 pageSize=20，风险可控但需关注。

### ⚠️ P1-2 大量内联样式（中优先）
- 现象：多个页面组件使用 `style={{ ... }}` 内联样式（如 `DeviceList.tsx`、`Dashboard.tsx`），不利于浏览器缓存和样式复用。
- 建议：逐步将内联样式提取到 CSS Modules（`.module.less`），提升渲染性能。

### ⚠️ P1-3 图表组件按需引入（中优先）
- 现象：BizCharts/G2 图表组件可能全量引入，增加 bundle 体积。
- 建议：确认 `@bizcharts/react` 按需引入配置，仅打包使用到的图表类型。

### ⚠️ P2-1 TypeScript 类型错误（低优先）
- 现象：约 60 个 TypeScript 类型错误集中在复杂业务模块（Device/Failure），不影响运行时但影响开发体验。
- 建议：逐步修复类型错误，提升代码可维护性。

---

## 三、验证建议
- 本地 `pnpm dev` 打开首页 Dashboard、设备列表，观察首屏加载速度和路由切换流畅度。
- 使用 Chrome DevTools Performance 面板录制路由切换，检查是否有长任务。
- 使用 `pnpm build && pnpm preview` 检查生产构建的 chunk 分割情况。

> 说明：本次仅记录已实施的安全修复；表格虚拟化、内联样式提取、图表按需引入为较大改动，建议按上述优先级在独立任务中推进。
