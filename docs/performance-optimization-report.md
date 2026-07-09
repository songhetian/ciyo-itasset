# itasset-front 性能诊断与优化报告

> 日期：2026-07-08 ｜ 范围：运行时卡顿/交互不流畅 ｜ 技术栈：Vue3 + Element Plus + UnoCSS + ECharts6 + Pinia
> 本文档记录诊断结论、**已实施的修复**与**待办建议（未实施）**。

---

## 一、已实施的修复（低风险高收益，已改代码）

### ✅ P0-1 修复：图表重复渲染 + 缺失防抖
**问题**：`art-line-chart` 组件自身有一个 `watch`（deep）调用 `renderChart`，同时 `useChartComponent` 内部也有一个 `watch`（deep）调用 `updateChart`。同一份 `props.data` 变化会**触发两次全量 `setOption`**，造成图表"闪一下再画一下"、交互卡顿。
- 文件：`src/components/core/charts/art-line-chart/index.vue`
  - 删除组件内冗余的 `watch([...], renderChart, { deep:true })`，数据变更统一交给 `useChartComponent` 内部 watch。
- 文件：`src/hooks/core/useChart.ts`
  - 将 `watch(watchSources, updateChart, { deep: true })` 改为 `watchDebounced(..., { deep: true, debounce: 150 })`（引入 `@vueuse/core` 的 `watchDebounced`），与文件注释中"防抖处理"的初衷一致，避免频繁数据更新时连续重绘。
- 影响：所有图表组件（bar/line/ring/h-bar 等）均受益。

### ✅ P1-4 修复：路由守卫每跳打印完整路由对象
- 文件：`src/router/guards/beforeEach.ts:146`
  - `console.log(to)` → `if (import.meta.env.DEV) console.debug('[router]', to.path)`
  - 生产已 `drop_console`，仅改善开发期体验，避免频繁导航时大量日志拖慢 devtools。

### ✅ P2-1 修复：设备统计组件调试日志残留
- 文件：`src/views/itam/device/device-stats.vue`
  - 删除 `loadData`/`onMounted`/`watch` 中的 4 处调试 `console.log`，保留 `catch` 内的 `console.error`（有用）。

---

## 二、待办建议（未实施，需谨慎/另行规划）

### ⚠️ P0-2 图标全局注册（暂不处理）
- 现象：`src/main.ts:36-39` 将 `@element-plus/icons-vue` 全部 700+ 图标 `app.component('ele-'+name)` 注册，导致整个图标包被打进 bundle，首屏 JS 解析成本偏高。
- **为什么没动**：模板中存在大量 `icon="ele-Delete"`、`<ele-Search />` 等依赖全局注册的用法（已 grep 确认 ~40+ 处），直接删除全局注册会**直接崩溃**。
- 建议：纳入「视觉焕新设计规范」里的 **Lucide 图标迁移**阶段统一处理——按 `docs/ui-visual-refresh-design-system.md` 第 5/11 章，用 Iconify 逐步替换 `ele-*` 用法，迁移完成后即可移除全局注册，届时首屏体积明显下降。

### ⚠️ P1-1 表格未虚拟化（高优先，建议下一步）
- 现象：`ArtTable` 基于原生 `el-table`，无虚拟滚动；分页器 `pageSizes` 含 100，大页-size 或超大列表会渲染成百上千 `<tr>`，滚动卡死。
- 建议：引入 `vue-virtual-scroller` 或 `el-table-v2` 对 `ArtTable` 做虚拟化封装；至少把分页最大页大小限制在 ≤50 并强制大列表分页。

### ⚠️ P1-2 锁屏 500ms 常驻定时器（中优先，需谨慎）
- 现象：`art-screen-lock` 的 `disableDevTools()` 在 `onMounted` 启动 `setInterval(checkDevTools, 500)`，即使未锁屏也每 500ms 执行；并在 `document` 上挂了 4 个捕获阶段全局监听器。
- 为什么没动：该逻辑与**锁屏安全**相关，盲改可能破坏锁屏功能。
- 建议：将定时器与监听器改为**仅锁屏状态启用**（锁定即启动、解锁即 `clearInterval` 并移除监听），由熟悉该模块的同学评估后实施。

### ⚠️ P1-3 KeepAlive 缓存 10 页叠加图表 Observer（中优先）
- 现象：`<KeepAlive :max="10">` 缓存含图表的页面，其 `window resize` 监听 / `ResizeObserver` / `IntersectionObserver` 在切走后不释放，多页叠加导致 resize/主题切换时延迟。
- 建议：适度调低 `:max`（5~6）；在 `onDeactivated` 中暂停图表 Observer；或用 `exclude` 排除重图表页。

---

## 三、验证建议
- 本地 `pnpm dev` 打开首页 Dashboard、设备列表，观察图表是否还有"重绘闪烁"、切换路由控制台是否干净。
- 若条件允许，对比修复前后首屏 TTI / 图表交互帧率（DevTools Performance 录制）。

> 说明：本次仅实施确认安全的修复；图标体积、表格虚拟化、锁屏定时器、KeepAlive 为较大改动，建议按上述优先级在独立任务中推进。
