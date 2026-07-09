# CIYO IT 资产管理系统 · 视觉焕新设计规范（Design System）

> 版本：v1.0 ｜ 日期：2026-07-08 ｜ 适用：itasset-front（Vue3 + Element Plus + UnoCSS）
> 本文档为**纯设计规范**，不改动任何业务代码。团队按「第 11 章 落地指引」执行焕新。

---

## 0. 文档说明 & 使用方式

| 角色 | 怎么用本文档 |
|------|--------------|
| 前端开发 | 直接抄「第 12 章 Token 速查表」；改样式时对照「第 7 章 组件规范」与「第 11 章 落地指引」 |
| UI 审核 | 按「第 9 章 关键页面视觉说明」验收页面 |
| 测试 | 按「第 10 章 可访问性要求」做无障碍回归 |

**本次焕新边界（重要）**
- ✅ 只改**视觉**：配色、字体、圆角、间距、阴影、图标、组件外观
- ❌ 不改页面结构、不改交互流程、不改业务逻辑
- ❌ 不交付暗色模式（本次仅亮色规范）
- ❌ 不引入新 UI 框架（继续用 Element Plus + UnoCSS，通过覆盖 CSS 变量与 `art-*` 组件样式实现焕新）

---

## 1. 设计原则与品牌调性

**一句话定位**：专业可信的资产管理工具，但用温暖、亲和的方式表达——不让用户觉得在"操作系统"，而是在"用助手"。

### 1.1 三大调性关键词
1. **清新（Fresh）**——蓝绿 teal 主色带来干净、通透的第一印象
2. **亲和（Friendly）**——圆角、柔和阴影、友好插画/空状态，降低"后台系统"的冷硬感
3. **可信（Trustworthy）**——克制的用色、清晰的层级、稳定的对齐，传递专业感

### 1.2 「要做」与「不做」
| 要做 | 不做 |
|------|------|
| 主色统一收敛在 teal 家族 | 滥用多种高饱和色彩（红绿蓝紫齐飞） |
| 大圆角 + 柔和阴影做"卡片感" | 全站直角、硬边框、重投影 |
| 用 Lucide 统一图标语言 | 混用多种风格图标 |
| 留白充足、信息有呼吸感 | 把页面塞满、密度过高 |
| 状态用柔和语义色 | 用刺眼大红大绿做常态提示 |

### 1.3 语气（文案）
- 操作反馈用「人话」：如"已为你保存""设备已分配给你"
- 空状态给引导：不说"无数据"，说"还没有设备，点击右上角新增一台"
- 错误不吓人：避免全屏红色警告，用行内提示 + 温和文案

---

## 2. 色彩系统

### 2.1 主色 —— teal 梯度
主色取**偏蓝的 teal**，约 `#0D9488`（Tailwind teal-600），稳定、专业、信任感强。

| Token | Hex | 用途 |
|-------|-----|------|
| `--c-primary-50` | `#F0FDFA` | 主色极浅底（选中行、标签底） |
| `--c-primary-100` | `#CCFBF1` | 主色浅底（hover 浅块） |
| `--c-primary-200` | `#99F6E4` | 主色浅描边 |
| `--c-primary-300` | `#5EEAD4` | 主色浅装饰 |
| `--c-primary-400` | `#2DD4BF` | 主色亮态（禁用主按钮时文字） |
| `--c-primary-500` | `#14B8A6` | 主色次阶（链接、小强调） |
| `--c-primary-600` | `#0D9488` | **主色（按钮、主强调）** |
| `--c-primary-700` | `#0F766E` | 主色 hover |
| `--c-primary-800` | `#115E59` | 主色 active / 按压 |
| `--c-primary-900` | `#134E4A` | 主色深（深色文字配主色底） |

> Element Plus 映射：`--el-color-primary` = `#0D9488`，其余 `light-3/5/7/8/9` 依次对应 700/500/300/200/100（见第 11 章）。

### 2.2 中性色 —— 微暖灰阶
为贴合"温暖"调性，中性灰带极轻的青绿倾向（非纯灰），避免冷硬。

| Token | Hex | 用途 |
|-------|-----|------|
| `--c-bg-page` | `#F5F7F7` | 页面整体背景 |
| `--c-bg-surface` | `#FFFFFF` | 卡片 / 弹窗 / 容器背景 |
| `--c-bg-subtle` | `#F0F3F3` | 次级区块、表头、hover 行 |
| `--c-border` | `#E4E9E9` | 默认边框、分割线 |
| `--c-border-strong` | `#CBD5D5` | 输入框边框、强调分割 |
| `--c-text-1` | `#1A2E2E` | 主文本（标题、重点） |
| `--c-text-2` | `#3D4F4F` | 常规文本 |
| `--c-text-3` | `#647676` | 次要文本、说明 |
| `--c-text-4` | `#9AA8A8` | 占位符、禁用文字 |

**对比度校验**：`--c-text-1`(#1A2E2E) on `--c-bg-surface`(#FFF) ≈ 14:1 ✅；`--c-text-3` on white ≈ 4.7:1 ✅（达 WCAG AA）。

### 2.3 语义色（柔和版）
刻意降低饱和度，避免刺眼，与 teal 主色协调共存。

| 语义 | Token | Hex | 浅底 bg | 典型场景 |
|------|-------|-----|---------|----------|
| 成功 | `--c-success` | `#16A34A` | `#DCFCE7` | 操作成功、审批通过 |
| 警告 | `--c-warning` | `#F59E0B` | `#FEF3C7` | 库存预警、待处理 |
| 错误 | `--c-error` | `#E2553F` | `#FDE8E3` | 校验失败、报废 |
| 信息 | `--c-info` | `#3B82F6` | `#E0F2FE` | 提示、引导 |

### 2.4 业务状态色（设备生命周期标签）
| 状态 | 中文 | Hex | 标签底 |
|------|------|-----|--------|
| in_stock | 在库 | `#0D9488` | `#CCFBF1` |
| using | 使用中 | `#16A34A` | `#DCFCE7` |
| maintenance | 维修中 | `#F59E0B` | `#FEF3C7` |
| scrapped | 已报废 | `#94A3A3` | `#EEF2F2` |

### 2.5 色彩使用纪律
- **主色面积 ≤ 20%** 页面：只用于主按钮、关键强调、选中态。大面积色块用中性底。
- **一个页面主色 + 中性 + 至多 1 个语义色**，避免色彩爆炸。
- 链接用 `--c-primary-600`；hover 变 `--c-primary-700`。

---

## 3. 字体与排版

### 3.1 字体栈
```css
--font-sans: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC",
             "Microsoft YaHei", "Hiragino Sans GB", "Segoe UI", Roboto, sans-serif;
--font-mono: "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
```
- 西文优先 Inter（现代、中性、专业），中文回退到系统字体（零加载成本）。
- 数字 / 设备编号 / 序列号用等宽字体，对齐更整齐。
- Element Plus 字体覆盖：`--el-font-family: var(--font-sans)`。

### 3.2 字号阶梯（基准 14px / 1rem）
| Token | 字号 | 行高 | 字重 | 用途 |
|-------|------|------|------|------|
| `--fs-display` | 28px | 1.3 | 700 | 页面大标题、登录主标 |
| `--fs-h1` | 22px | 1.35 | 600 | 区块标题 |
| `--fs-h2` | 18px | 1.4 | 600 | 卡片标题 |
| `--fs-h3` | 16px | 1.4 | 600 | 小节标题 |
| `--fs-body-lg` | 15px | 1.6 | 400 | 正文强调 |
| `--fs-body` | 14px | 1.6 | 400 | **默认正文** |
| `--fs-body-sm` | 13px | 1.5 | 400 | 次要说明 |
| `--fs-caption` | 12px | 1.4 | 500 | 标签、脚注 |

### 3.3 排版规则
- 段落正文行高 **1.6**，保证长文本可读。
- 标题与正文间距 ≥ 12px；区块之间间距 ≥ 24px。
- 字重只用 400 / 500 / 600 / 700 四档，不滥用细体。
- 中文标点用全角；数字与中文间不加空格。

---

## 4. 圆角 / 间距 / 阴影 / 层级

### 4.1 圆角（统一走"柔和"路线）
| Token | 值 | 用途 |
|-------|-----|------|
| `--radius-sm` | 6px | 输入框、小标签、按钮（小） |
| `--radius-md` | 10px | 卡片、对话框、大按钮 |
| `--radius-lg` | 14px | 大卡片、抽屉、区块容器 |
| `--radius-xl` | 20px | 登录卡片、首页大卡 |
| `--radius-pill` | 999px | 胶囊标签、头像、开关 |

Element Plus 覆盖：`--el-border-radius-base: 8px`、`--el-border-radius-small: 6px`、`--el-border-radius-round: 999px`。

### 4.2 间距（4px 基准）
刻度：`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48`（对应 token `--sp-1`…`--sp-12`）。
- 组件内元素间距：8–12px
- 卡片内边距：16–20px
- 卡片之间间距：16–24px
- 区块之间：32–40px

### 4.3 阴影（柔和、低透明、带青绿倾向）
| Token | 值 | 用途 |
|-------|-----|------|
| `--shadow-sm` | `0 1px 2px rgba(15,40,40,.06)` | 输入框 focus、小元素 |
| `--shadow-md` | `0 4px 12px rgba(15,40,40,.08)` | 卡片默认 |
| `--shadow-lg` | `0 12px 32px rgba(15,40,40,.10)` | 对话框、抽屉、浮层 |
| `--shadow-focus` | `0 0 0 3px rgba(13,148,136,.28)` | 焦点环（键盘可达性） |

> 禁止重投影（如 `0 20px 60px` 大黑影），避免"廉价感"。

### 4.4 层级（z-index 规范）
`--z-base:0` / `--z-sticky:100`(顶栏) / `--z-drawer:1000` / `--z-modal:1100` / `--z-toast:1200` / `--z-mask:1300`。

---

## 5. 图标规范（Lucide via Iconify）

### 5.1 规则
- **全站统一 Lucide 图标**（线性、圆角端点、2px 描边）。
- 项目已配 UnoCSS `preset-icons`，直接用 `i-lucide-<name>` 语法，无需额外引入组件。
- 替换路径：逐步将 `@element-plus/icons-vue` 的 `<ElIcon><XXX/></ElIcon>` 改为 `<i class="i-lucide-xxx" />` 或封装 `<Icon name="xxx" />`。

### 5.2 尺寸 & 颜色
| 场景 | 尺寸 | 颜色 |
|------|------|------|
| 导航菜单 | 18px | 常规 `--c-text-2`，选中 `--c-primary-600` |
| 按钮内图标 | 16px | 跟随按钮文字色 |
| 卡片标题图标 | 18px | `--c-primary-600` |
| 状态/空状态大图 | 48–64px | `--c-text-4` 或主色浅 |

### 5.3 使用纪律
- 同一含义只用同一图标（如"编辑"永远用 `pencil`，不混 `edit`）。
- 图标必须带 `aria-label` 或 `title`；纯装饰图标加 `aria-hidden="true"`。
- 导航与重点入口用 Lucide；历史遗留的 EP 功能性图标（增删改查小图标）允许过渡期共存，但新页面一律 Lucide。

### 5.4 常用图标映射（起步清单）
| 含义 | Lucide name |
|------|-------------|
| 设备 | `laptop` / `monitor` |
| 配件 | `cpu` / `hard-drive` |
| 型号 | `box` |
| 盘点 | `clipboard-check` |
| 故障 | `alert-triangle` |
| 维修 | `wrench` |
| 申请 | `file-text` |
| 审批 | `check-circle` |
| 仪表盘 | `layout-dashboard` |
| 设置 | `settings` |
| 新增 | `plus` |
| 编辑 | `pencil` |
| 删除 | `trash-2` |
| 搜索 | `search` |
| 导出 | `download` |
| 通知 | `bell` |

---

## 6. 核心组件视觉规范

> 每个组件给出：默认 / hover / 禁用 / 状态。间距与圆角引用第 4 章 token。

### 6.1 Button 按钮
| 类型 | 背景 | 文字 | 圆角 | 备注 |
|------|------|------|------|------|
| 主要 primary | `#0D9488` | `#FFF` | 8px | hover `#0F766E`，active `#115E59`，focus 用 `--shadow-focus` |
| 次要 default | `#FFF`，边框 `#CBD5D5` | `#3D4F4F` | 8px | hover 底 `#F0F3F3` |
| 文字 text | 透明 | `#0D9488` | 8px | hover 底 `#CCFBF1` |
| 危险 danger | `#E2553F` | `#FFF` | 8px | hover `#C9482F` |
| 禁用 | `#E4E9E9` | `#9AA8A8` | 8px | 不可点 |

- 高度：默认 36px，小号 28px，大号 40px。
- 主按钮旁不并列两个主按钮；主操作唯一。

### 6.2 Input / Select 输入框
- 高度 36px，圆角 8px，边框 `#CBD5D5`，底 `#FFF`。
- focus：边框 `#0D9488` + `--shadow-focus`。
- placeholder 色 `#9AA8A8`。
- 错误态：边框 `#E2553F` + 下方 `--c-error` 文案。

### 6.3 Table 表格
- 表头：底 `#F0F3F3`，文字 `#3D4F4F`，字重 600，无纵向边框。
- 行高 48px（舒适可读），hover 行底 `#F0F3F3`。
- 斑马纹**关闭**（更干净），用 hover 区分行。
- 操作列按钮用文字按钮（teal），不堆图标按钮。
- 大量数据（>50 行）必须虚拟滚动（见性能优化）。

### 6.4 Tag 标签
- 圆角 999px（胶囊），字重 500，字号 12px。
- 业务状态用第 2.4 章状态色（浅底 + 深字）。
- 普通标签：浅灰底 `#F0F3F3` + `#3D4F4F` 字。

### 6.5 Dialog 对话框
- 圆角 14px，阴影 `--shadow-lg`，底 `#FFF`，内边距 24px。
- 标题 18px/600 `#1A2E2E`；遮罩 `rgba(26,46,46,.45)`。
- 底部操作区右对齐，主按钮在右。

### 6.6 Drawer 抽屉（设备详情等）
- 圆角左侧 14px，阴影 `--shadow-lg`。
- 头部固定：标题 + 关闭（`x` Lucide）。
- 内容分区用「小节标题 16px/600 + 分割线」组织。
- 宽度：详情 560px，表单 480px，移动端 100%。

### 6.7 Tabs 标签页
- 选中态：底部 2px `#0D9488` 实线 + 文字 `#0D9488`；未选 `#647676`。
- 圆角 0（标签不加圆角），padding 12px 16px。

### 6.8 Pagination 分页
- 页码按钮圆角 8px，当前页 `#0D9488` 底白字；hover 浅底。
- 与表格间距 16px，右对齐。

### 6.9 Steps 步骤条（审批/盘点流程）
- 完成节点：`#0D9488` 实心圆 + 连线；当前：`#0D9488` 描边 + 白底；未达：灰 `#CBD5D5`。
- 节点内用 Lucide 勾选图标。

### 6.10 Card 卡片
- 白底，圆角 14px，阴影 `--shadow-md`，内边距 20px。
- 标题区：18px/600 + 可选 Lucide 图标（teal）。
- 悬浮不放大阴影（保持克制）。

---

## 7. 布局与导航壳规范

### 7.1 侧边栏（Sidebar）
- 背景 `#FFF`，右侧 1px `#E4E9E9` 分割。
- 宽度：展开 232px，收起 64px。
- 菜单项：圆角 8px，常规 `#3D4F4F`，hover 浅底 `#F0F3F3`，**选中** `#0D9488` 浅底 `#CCFBF1` + 文字 `#0D9488` + 左侧 3px teal 条。
- 图标 18px Lucide，选中变 teal。
- 分组标题：12px/500 `#9AA8A8`，字间距加宽。

### 7.2 顶栏（Header）
- 高度 56px，底 `#FFF`，下边 1px `#E4E9E9`，`backdrop-filter` 毛玻璃保留。
- 左侧面包屑（移动端隐藏），右侧：全局搜索、通知（Lucide `bell`）、用户菜单（头像圆形）。
- 用户菜单触发器：圆形头像 + 姓名，hover 浅底。

### 7.3 工作标签页（Work Tab）
- 顶部多标签，圆角 8px，选中白底 + teal 小圆点，关闭 `x` 图标。
- 与内容区间 1px 分割。

### 7.4 页面容器
- 最大宽度不限（后台），内容区 padding 24px。
- 面包屑 → 页面标题（22px/600）→ 操作区（右上）→ 内容卡片。

---

## 8. 关键页面视觉说明

> 以下 6 页为「代表页」，其余页面按相同 token 与组件规范套用即可。

### 8.1 登录页（Login）
- **布局**：居中卡片（圆角 20px，阴影 `--shadow-lg`），左侧品牌区（teal 渐变 `#0D9488→#0F766E` + 产品名 + 一句 slogan），右侧表单区（白底）。
- **表单**：账号/密码输入框（第 6.2），主按钮 teal 满宽；下方"记住我"文字按钮。
- **气质**：渐变品牌区传递温度，右侧留白充足不拥挤。
- **注意**：错误提示用行内温和文案，不做全屏红。

### 8.2 首页 Dashboard / 数据中控
- **顶部**：4 个统计卡（圆角 14px），每卡：Lucide 图标（teal 浅底圆）+ 大数字（28px/700）+ 标签（12px/500 灰）+ 同比小标。
- **中部**：2 个图表卡（ECharts，配色用 teal 梯度 + 中性灰，禁止彩虹色）。
- **快捷入口**：图标 + 文字的胶囊/卡片网格，Lucide 图标。
- **预警区**：库存预警列表用 warning 语义色标签。
- **注意**：数字用等宽字体对齐；图表配色统一走 teal 家族。

### 8.3 设备列表（通用表格页代表，覆盖 80% 页面）
- **页头**：标题 + 右侧「新增设备」主按钮（teal）。
- **筛选栏**：一行搜索 + 状态/分类下拉（圆角 8px），「查询/重置」按钮。
- **表格**：第 6.3 规范；状态列用胶囊标签（第 2.4）；操作列用 teal 文字按钮（详情/编辑/分配/报废）。
- **分页**：第 6.8。
- **空状态**：Lucide 大图（`laptop` 灰）+ "还没有设备，点击右上角新增一台" 引导文案 + 主按钮。
- **注意**：>50 行开启虚拟滚动；列过多时次要列可收起。

### 8.4 设备详情抽屉（Drawer）
- 左侧 3px teal 条 + 标题"设备编号"（等宽字体）。
- 顶部：状态胶囊 + 「编辑/分配/报废」文字按钮。
- 内容分区：基础信息 / 配件清单 / 升级记录 / 操作日志，用 Tabs 或小节标题组织。
- 配件清单用小型表格；升级记录用时间线（teal 节点）。
- 关闭用 `x` 图标。

### 8.5 申请 / 审批流程页
- **申请表单**：标准表单（第 6.2），类型用 Segmented 或 Radio（teal 选中）。
- **审批流**：Steps 步骤条（第 6.9）——提交 → 审批中（指定审批人头像）→ 通过/驳回。
- **状态**：待审批用 warning 标签，通过用 success，驳回用 error。
- **注意**：审批人选择用用户选择器（圆角卡片 + 头像）。

### 8.6 设置面板（主题/布局配置）
- 入口：齿轮图标（`settings`），右侧抽屉或弹窗。
- 分区：主题（亮色已定，可预览 teal 梯度）、布局（左/顶/混合，用迷你示意图）、主色（7 个预设色板，当前 teal 高亮）、圆角滑杆、边框模式。
- **注意**：本次砍暗色，设置里「暗色」选项移除或置灰说明"即将支持"。

---

## 9. 可访问性要求（WCAG AA）

| 项目 | 要求 |
|------|------|
| 对比度 | 正文 ≥ 4.5:1，大字 ≥ 3:1（见 2.2 校验） |
| 焦点态 | 所有可交互元素有可见焦点环（`--shadow-focus`），键盘可达 |
| 触控区 | 按钮/图标最小 44×44px（移动端） |
| 语义 | 用 `<button>/<nav>/<main>/<table>` 等语义标签；图标加 `aria-label` |
| 表单 | 每个输入有 `<label>` 关联；错误用 `aria-describedby` |
| 动效 | 尊重 `prefers-reduced-motion`，过渡 ≤ 200ms |

---

## 10. 性能基线（焕新同时不引入卡顿）

视觉焕新**不能**以性能为代价。落地时注意：
- 阴影/模糊（backdrop-filter）克制使用，避免整页毛玻璃。
- 渐变仅用于登录品牌区等少量位置。
- 图标走 Iconify（按需，无额外 JS 体积）。
- 具体性能优化见独立任务（表格虚拟化、ECharts 按需、代码分割）。

---

## 11. 落地指引（团队执行清单）

### 11.1 Element Plus CSS 变量覆盖（在全局样式入口添加）
```css
:root {
  --el-color-primary: #0D9488;
  --el-color-primary-light-3: #0F766E; /* hover */
  --el-color-primary-light-5: #14B8A6;
  --el-color-primary-light-7: #5EEAD4;
  --el-color-primary-light-8: #99F6E4;
  --el-color-primary-light-9: #CCFBF1;
  --el-color-success: #16A34A;
  --el-color-warning: #F59E0B;
  --el-color-danger: #E2553F;
  --el-color-error: #E2553F;
  --el-color-info: #3B82F6;
  --el-border-radius-base: 8px;
  --el-border-radius-small: 6px;
  --el-border-radius-round: 999px;
  --el-font-family: var(--font-sans);
  --el-text-color-primary: #1A2E2E;
  --el-text-color-regular: #3D4F4F;
  --el-text-color-secondary: #647676;
  --el-text-color-placeholder: #9AA8A8;
  --el-border-color: #E4E9E9;
  --el-border-color-light: #E4E9E9;
  --el-fill-color-blank: #FFFFFF;
  --el-bg-color: #FFFFFF;
}
```

### 11.2 art-* 组件样式覆盖
在 `src/assets/styles/custom/` 下新建 `theme-teal.scss`，覆盖：
- `.art-sidebar-menu` 选中态（teal 浅底 + 左条）
- `.art-header-bar` 高度/分割线
- `.art-stats-card` / `.art-bar-chart-card` 等卡片圆角与阴影
- 全局 `border-radius` 与圆角变量对齐第 4 章

### 11.3 图标替换路径
1. 确认 UnoCSS `preset-icons` 已启用（项目已配）。
2. 新增封装组件 `<Icon name="lucide:xxx" />`（基于 `@iconify/vue` 或 UnoCSS `i-` 语法）。
3. 按第 5.4 清单，逐个页面替换 `@element-plus/icons-vue` 引用。
4. 过渡期允许 EP 图标共存，新页面强制 Lucide。

### 11.4 字体引入
- 西文 Inter 通过 `<link>` 引入 Google Fonts 或用 `@fontsource/inter`（如需离线）。
- 中文用系统字体栈，无需引入。

### 11.5 暗色开关处理
- 设置面板移除/置灰「暗色」选项，或保留入口但提示"亮色主题已优化，暗色即将支持"。
- 删除 `html.dark` 相关强制逻辑（或保留代码但默认不暴露）。

---

## 12. 附录：Token 速查表（开发直接抄）

```
/* 主色 */
--c-primary-50:#F0FDFA  --c-primary-100:#CCFBF1 --c-primary-200:#99F6E4
--c-primary-300:#5EEAD4 --c-primary-400:#2DD4BF --c-primary-500:#14B8A6
--c-primary-600:#0D9488(主) --c-primary-700:#0F766E(hover) --c-primary-800:#115E59(active) --c-primary-900:#134E4A

/* 中性 */
--c-bg-page:#F5F7F7 --c-bg-surface:#FFFFFF --c-bg-subtle:#F0F3F3
--c-border:#E4E9E9 --c-border-strong:#CBD5D5
--c-text-1:#1A2E2E --c-text-2:#3D4F4F --c-text-3:#647676 --c-text-4:#9AA8A8

/* 语义 */
--c-success:#16A34A --c-warning:#F59E0B --c-error:#E2553F --c-info:#3B82F6

/* 圆角 */
--radius-sm:6px --radius-md:10px --radius-lg:14px --radius-xl:20px --radius-pill:999px

/* 间距 4px 基准 */ 4/8/12/16/20/24/32/40/48
/* 阴影 */ --shadow-sm/main/lg/focus 见 4.3
/* 字体 */ --font-sans:"Inter",PingFang SC,Microsoft YaHei,...
/* 字号 */ display28/h1-22/h2-18/h3-16/body14/sm13/caption12
```

---

> 文档结束。执行中遇到边界模糊处，以「温暖、克制、可信」三原则裁决；重大分歧回到本文档第 1 章确认。
