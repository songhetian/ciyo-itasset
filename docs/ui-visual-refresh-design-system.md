# CIYO IT 资产管理系统 · 视觉设计规范（Design System）

> 版本：v2.0 ｜ 日期：2026-07-11 ｜ 适用：frontend（React 19 + Arco Design Pro + Less）
> 本文档为**纯设计规范**，团队按「第 11 章 落地指引」执行视觉对齐。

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
- ✅ 亮色/暗色均支持（Arco Design 原生暗色模式）
- ✅ 继续用 Arco Design Pro，通过覆盖 CSS 变量与 Less 样式实现视觉统一

---

## 1. 设计原则与品牌调性

**一句话定位**：专业可信的资产管理工具，但用温暖、亲和的方式表达——不让用户觉得在"操作系统"，而是在"用助手"。

### 1.1 三大调性关键词
1. **清新（Fresh）**——Arco 蓝主色带来干净、通透的第一印象
2. **亲和（Friendly）**——圆角、柔和阴影、友好空状态，降低"后台系统"的冷硬感
3. **可信（Trustworthy）**——克制的用色、清晰的层级、稳定的对齐，传递专业感

### 1.2 「要做」与「不做」
| 要做 | 不做 |
|------|------|
| 主色统一收敛在 Arco 蓝家族 | 滥用多种高饱和色彩（红绿蓝紫齐飞） |
| 圆角 + 柔和阴影做"卡片感" | 全站直角、硬边框、重投影 |
| 用 Arco Design 图标 + Lucide 补充统一图标语言 | 混用多种风格图标 |
| 留白充足、信息有呼吸感 | 把页面塞满、密度过高 |
| 状态用柔和语义色 | 用刺眼大红大绿做常态提示 |

### 1.3 语气（文案）
- 操作反馈用「人话」：如"已为你保存""设备已分配给你"
- 空状态给引导：不说"无数据"，说"还没有设备，点击右上角新增一台"
- 错误不吓人：避免全屏红色警告，用行内提示 + 温和文案

---

## 2. 色彩系统

### 2.1 主色 —— Arco 蓝
主色取 Arco Design 默认蓝 `#165DFF`，通过 `settings.json` 的 `themeColor` 配置，Vite 构建时映射到 `--arcoblue-6`。

| Token | Hex | 用途 |
|-------|-----|------|
| `--arcoblue-1` | `#E8F3FF` | 主色极浅底（选中行、标签底） |
| `--arcoblue-2` | `#BEDAFF` | 主色浅底（hover 浅块） |
| `--arcoblue-3` | `#94BFFF` | 主色浅描边 |
| `--arcoblue-4` | `#6AA1FF` | 主色浅装饰 |
| `--arcoblue-5` | `#4080FF` | 主色亮态（禁用主按钮时文字） |
| `--arcoblue-6` | `#165DFF` | **主色（按钮、主强调）** |
| `--arcoblue-7` | `#0E42D2` | 主色 hover |
| `--arcoblue-8` | `#072CA6` | 主色 active / 按压 |
| `--arcoblue-9` | `#031A6F` | 主色深（深色文字配主色底） |
| `--arcoblue-10` | `#000C4D` | 主色极深 |

> Arco Design 映射：`--color-primary-6` = `#165DFF`（由 `settings.json` → Vite 定义 `--arcoblue-6` → Arco 变量体系自动生效）。

### 2.2 中性色 —— Arco 默认灰阶
使用 Arco Design 原生中性色变量，保持与组件库一致。

| Token | Hex | 用途 |
|-------|-----|------|
| `--color-bg-1` | `#FFFFFF` | 卡片 / 弹窗 / 容器背景 |
| `--color-bg-2` | `#F7F8FA` | 页面整体背景 |
| `--color-bg-3` | `#F2F3F5` | 次级区块、表头、hover 行 |
| `--color-fill-1` | `#F7F8FA` | 填充浅 |
| `--color-fill-2` | `#F2F3F5` | 填充中 |
| `--color-fill-3` | `#E5E6EB` | 填充深 |
| `--color-border` | `#E5E6EB` | 默认边框、分割线 |
| `--color-border-2` | `#C9CDD4` | 输入框边框、强调分割 |
| `--color-text-1` | `#1D2129` | 主文本（标题、重点） |
| `--color-text-2` | `#4E5969` | 常规文本 |
| `--color-text-3` | `#86909C` | 次要文本、说明 |
| `--color-text-4` | `#C9CDD4` | 占位符、禁用文字 |

**对比度校验**：`--color-text-1`(#1D2129) on `--color-bg-1`(#FFF) ≈ 15:1 ✅；`--color-text-3` on white ≈ 4.6:1 ✅（达 WCAG AA）。

### 2.3 语义色（Arco 原生）
使用 Arco Design 语义色，与组件库一致。

| 语义 | Token | Hex | 浅底 | 典型场景 |
|------|-------|-----|------|----------|
| 成功 | `--green-6` | `#00B42A` | `--green-1` `#E8FFEA` | 操作成功、审批通过 |
| 警告 | `--orange-6` | `#FF7D00` | `--orange-1` `#FFF7E8` | 库存预警、待处理 |
| 错误 | `--red-6` | `#F53F3F` | `--red-1` `#FFECE8` | 校验失败、报废 |
| 信息 | `--arcoblue-6` | `#165DFF` | `--arcoblue-1` `#E8F3FF` | 提示、引导 |

### 2.4 业务状态色（设备生命周期标签）
| 状态 | 中文 | Arco Tag color | 标签底 |
|------|------|-----------------|--------|
| in_stock | 在库 | `arcoblue` | `#E8F3FF` |
| in_use | 使用中 | `green` | `#E8FFEA` |
| maintenance | 维修中 | `orange` | `#FFF7E8` |
| scrapped | 已报废 | `gray` | `#F7F8FA` |

> Arco Tag 组件使用 `color` prop 传预设颜色字符串（如 `'arcoblue'`、`'green'`、`'orange'`、`'gray'`），无需手动写 RGB。

### 2.5 色彩使用纪律
- **主色面积 ≤ 20%** 页面：只用于主按钮、关键强调、选中态。大面积色块用中性底。
- **一个页面主色 + 中性 + 至多 1 个语义色**，避免色彩爆炸。
- 链接用 `--arcoblue-6`；hover 变 `--arcoblue-7`。

---

## 3. 字体与排版

### 3.1 字体栈
```css
--font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC",
             "Microsoft YaHei", "Hiragino Sans GB", "Segoe UI", Roboto,
             "Helvetica Neue", Arial, sans-serif;
--font-mono: "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
```
- 中文优先系统字体（零加载成本），西文回退到系统字体栈。
- 数字 / 设备编号 / 序列号用等宽字体，对齐更整齐。
- Arco Design 默认使用 `font-family: -apple-system, BlinkMacSystemFont...`，无需额外覆盖。

### 3.2 字号阶梯（基准 14px / 1rem）
| Token | 字号 | 行高 | 字重 | 用途 |
|-------|------|------|------|------|
| `--fs-display` | 28px | 1.3 | 700 | 页面大标题、登录主标 |
| `--fs-h1` | 22px | 1.35 | 600 | **页面标题（列表页）** |
| `--fs-h2` | 18px | 1.4 | 600 | 卡片标题、详情页标题 |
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
- **页面标题统一用 `<h1>` 标签**，详情页/表单页标题用 `<h2>`，小节标题用 `<h3>`。

---

## 4. 圆角 / 间距 / 阴影 / 层级

### 4.1 圆角
| Token | 值 | 用途 |
|-------|-----|------|
| `--radius-sm` | 4px | 小标签、小按钮 |
| `--radius-md` | 8px | 卡片、对话框、按钮（Arco 默认） |
| `--radius-lg` | 12px | 大卡片、抽屉、区块容器 |
| `--radius-xl` | 16px | 登录卡片、首页大卡 |
| `--radius-pill` | 999px | 胶囊标签、头像、开关 |

Arco Design 默认圆角：`--border-radius-small: 4px`、`--border-radius-medium: 8px`、`--border-radius-large: 8px`、`--border-radius-circle: 50%`。

### 4.2 间距（4px 基准）
刻度：`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48`。
- 组件内元素间距：8–12px
- 卡片内边距：16–20px
- 卡片之间间距：16–24px
- 区块之间：32–40px
- 内容区 padding：20–24px（当前 `layout.module.less` 使用 `16px 20px 0`）

### 4.3 阴影（柔和、低透明）
| Token | 值 | 用途 |
|-------|-----|------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,.04)` | 输入框 focus、小元素 |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,.08)` | 卡片默认 |
| `--shadow-lg` | `0 12px 32px rgba(0,0,0,.12)` | 对话框、抽屉、浮层 |
| `--shadow-focus` | `0 0 0 3px rgba(22,93,255,.20)` | 焦点环（键盘可达性） |

> 禁止重投影（如 `0 20px 60px` 大黑影），避免"廉价感"。
> 卡片 hover 不使用 `transform: translateY(-2px)` 放大效果，保持克制（仅微调阴影）。

### 4.4 层级（z-index 规范）
Arco Design 原生 z-index 体系：
- 顶栏：`100`（layout.module.less 中 `z-index: 100`）
- 侧边栏：`99`
- 抽屉：`1000`（Arco Drawer 默认）
- 弹窗：`1100`（Arco Modal 默认）
- 消息提示：`1200`（Arco Message 默认）
- 遮罩：`1300`

---

## 5. 图标规范

### 5.1 规则
- **主图标系统**：Arco Design 自带图标库（`@arco-design/web-react/icon`），线性风格，与组件库一致。
- **补充图标**：特定场景（空状态大图、品牌插画）可引入 Lucide via `@iconify/react`。
- 使用方式：
  - Arco 图标：`import { IconDashboard } from '@arco-design/web-react/icon';`
  - Lucide 补充：`import { Icon } from '@iconify/react'; <Icon icon="lucide:xxx" />`

### 5.2 尺寸 & 颜色
| 场景 | 尺寸 | 颜色 |
|------|------|------|
| 导航菜单 | 18px | 常规 `--color-text-2`，选中 `--arcoblue-6` |
| 按钮内图标 | 16px | 跟随按钮文字色 |
| 卡片标题图标 | 18px | `--arcoblue-6` |
| 状态/空状态大图 | 48–64px | `--color-text-4` 或主色浅 |

### 5.3 使用纪律
- 同一含义只用同一图标（如"编辑"永远用 `IconEdit`，不混用）。
- 图标必须带 `aria-label` 或 `title`；纯装饰图标加 `aria-hidden="true"`。
- 导航与重点入口用 Arco 图标；空状态、品牌插画可用 Lucide 补充。

### 5.4 常用图标映射（Arco Design）
| 含义 | Arco 图标 |
|------|-----------|
| 设备 | `IconStorage` / `IconDesktop` |
| 配件 | `IconTool` / `IconBranch` |
| 型号 | `IconApp` |
| 盘点 | `IconCheckCircle` |
| 故障 | `IconExclamationCircle` |
| 维修 | `IconTool` |
| 申请 | `IconFile` |
| 审批 | `IconCheckCircle` |
| 仪表盘 | `IconDashboard` |
| 设置 | `IconSettings` |
| 新增 | `IconPlus` |
| 编辑 | `IconEdit` |
| 删除 | `IconDelete` |
| 搜索 | `IconSearch` |
| 导出 | `IconDownload` |
| 通知 | `IconNotification` |
| 返回 | `IconLeft` |
| 折叠 | `IconMenuFold` / `IconMenuUnfold` |

---

## 6. 核心组件视觉规范

> 每个组件给出：默认 / hover / 禁用 / 状态。间距与圆角引用第 4 章 token。

### 6.1 Button 按钮
| 类型 | 背景 | 文字 | 圆角 | 备注 |
|------|------|------|------|------|
| 主要 primary | `#165DFF` | `#FFF` | 8px | hover `#0E42D2`，active `#072CA6`，focus 用 `--shadow-focus` |
| 次要 default | `#FFF`，边框 `#C9CDD4` | `#4E5969` | 8px | hover 底 `#F2F3F5` |
| 文字 text | 透明 | `#165DFF` | 8px | hover 底 `#E8F3FF` |
| 危险 danger | `#F53F3F` | `#FFF` | 8px | hover `#CB2634` |
| 禁用 | `#F2F3F5` | `#C9CDD4` | 8px | 不可点 |

- 高度：默认 32px（Arco 默认），小号 24px，大号 40px。
- 主按钮旁不并列两个主按钮；主操作唯一。
- 操作列用 `type="text"` 文字按钮，配合 `status` 属性区分语义。

### 6.2 Input / Select 输入框
- 高度 32px（Arco 默认），圆角 8px，边框 `#C9CDD4`，底 `#FFF`。
- focus：边框 `#165DFF` + `--shadow-focus`。
- placeholder 色 `#C9CDD4`。
- 错误态：边框 `#F53F3F` + 下方 `--red-6` 文案。
- placeholder 文案统一使用省略号 `…`（非 `...`）。

### 6.3 Table 表格
- 表头：底 `#F2F3F5`，文字 `#4E5969`，字重 500，无纵向边框。
- 行高 48px（舒适可读），hover 行底 `#F7F8FA`。
- 斑马纹**关闭**（更干净），用 hover 区分行。
- 操作列按钮用 `type="text"` 文字按钮（Arco 蓝），不堆图标按钮。
- 大量数据（>50 行）建议虚拟滚动。

### 6.4 Tag 标签
- Arco Tag 组件原生支持 `color` prop 预设色。
- 圆角 2px（Arco 默认 small）/ 4px（默认），字重 400，字号 12px。
- 业务状态用第 2.4 章状态色（`color="arcoblue"` 等）。
- 普通标签：`color="gray"` 或默认。

### 6.5 Modal 对话框
- 圆角 8px（Arco 默认），阴影 `--shadow-lg`，底 `#FFF`，内边距 24px。
- 标题 16px/500 `#1D2129`；遮罩 `rgba(29,33,41,.6)`（Arco 默认）。
- 底部操作区右对齐，主按钮在右。

### 6.6 Drawer 抽屉（设备详情等）
- 圆角默认 0（Arco Drawer 从侧边滑出）。
- 头部固定：标题 + 关闭（`x` Arco `IconClose`）。
- 内容分区用「小节标题 16px/600 + 分割线」组织。
- 宽度：详情 560px，表单 480px，移动端 100%。

### 6.7 Tabs 标签页
- 选中态：底部 2px `#165DFF` 实线 + 文字 `#165DFF`；未选 `#86909C`。
- 圆角 0（标签不加圆角），padding 12px 16px。
- Arco Tabs 组件原生支持此样式。

### 6.8 Pagination 分页
- 页码按钮圆角 2px（Arco 默认），当前页 `#165DFF` 底白字；hover 浅底。
- 与表格间距 16px，右对齐。

### 6.9 Steps 步骤条（审批/盘点流程）
- 完成节点：`#165DFF` 实心圆 + 连线；当前：`#165DFF` 描边 + 白底；未达：灰 `#C9CDD4`。
- Arco Steps 组件原生支持。

### 6.10 Card 卡片
- 白底，圆角 8px（Arco 默认 `--border-radius-medium`），阴影 `--shadow-md`（默认无阴影，hover 可微调）。
- 标题区：16px/500 + 可选 Arco 图标（蓝）。
- **hover 不使用 `transform: translateY(-2px)`**，保持克制（仅微调 shadow）。

---

## 7. 布局与导航壳规范

### 7.1 侧边栏（Sidebar）
- 背景 `#FFF`，右侧 1px `#E5E6EB` 分割。
- 宽度：展开 220px（`settings.json` 配置 `menuWidth: 220`），收起 48px。
- 菜单项：Arco Menu 默认样式，选中态 `#165DFF` 浅底 + 文字 `#165DFF`。
- 图标 18px Arco 图标，选中变蓝。
- 分组标题：12px/500 `#86909C`。
- 折叠按钮：右下角 24×24px，圆角 2px，hover 浅底。

### 7.2 顶栏（Header）
- 高度 60px（`@nav-size-height: 60px`），底 `#FFF`，下边 1px `#E5E6EB`。
- 左侧 Logo + 产品名，右侧：全局搜索、语言切换、通知（Arco `IconNotification`）、主题切换、用户菜单（头像圆形）。
- 用户菜单触发器：圆形头像 + 姓名，hover 浅底。

### 7.3 页面容器
- 最大宽度不限（后台），内容区 padding `16px 20px 0`（当前 layout.module.less 配置）。
- 面包屑 → 页面标题（h1/22px/600）→ 操作区（右上）→ 内容卡片。

---

## 8. 关键页面视觉说明

> 以下 6 页为「代表页」，其余页面按相同 token 与组件规范套用即可。

### 8.1 登录页（Login）
- **布局**：左右分栏。左侧品牌区（渐变背景 + 产品名 + slogan），右侧表单区（白底）。
- **品牌区渐变**：当前 `linear-gradient(163.85deg, #1D2129 0%, #00308F 100%)`（深蓝渐变）。
- **表单**：账号/密码输入框（第 6.2），主按钮蓝满宽；下方"记住我"文字按钮。
- **品牌文案**：应显示 "CIYO IT资产管理" 而非 "Arco Design Pro"。
- **注意**：错误提示用行内温和文案，不做全屏红。

### 8.2 首页 Dashboard / 数据中控
- **顶部**：4 个统计卡（圆角 8px），每卡：Arco 图标（蓝浅底圆）+ 大数字（28px/700）+ 标签（12px/500 灰）。
- **中部**：设备状态分布卡，4 个子卡显示各状态数量，用 Tag 标注状态色。
- **底部**：维修中、近7天升级、近30天升级统计卡。
- **注意**：数字用等宽字体对齐；卡片 hover 不放大（去掉 `translateY`）。

### 8.3 设备列表（通用表格页代表，覆盖 80% 页面）
- **页头**：h1 标题 + 右侧「新增设备」主按钮（蓝）。
- **筛选栏**：一行搜索 + 状态/分类下拉（圆角 8px），「查询/重置」按钮。
- **表格**：第 6.3 规范；状态列用 Tag 标签（第 2.4）；操作列用 `type="text"` 文字按钮（详情/编辑/分配/报废）。
- **分页**：第 6.8。
- **空状态**：Arco `Empty` 组件 + 引导文案 + 主按钮。
- **注意**：>50 行建议虚拟滚动；列过多时次要列可收起。

### 8.4 设备详情页
- **页头**：返回按钮 + h2 设备名称 + 状态 Tag + 「编辑」主按钮。
- **内容**：Arco `Descriptions` 组件展示基础信息，bordered 模式。
- **注意**：使用语义化标题层级（h2 为详情页标题）。

### 8.5 申请 / 审批流程页
- **申请表单**：标准表单（第 6.2），类型用 Radio（蓝选中）。
- **审批流**：Steps 步骤条（第 6.9）——提交 → 审批中 → 通过/驳回。
- **状态**：待审批用 warning Tag，通过用 success，驳回用 error。

### 8.6 设置面板（主题/布局配置）
- 入口：齿轮图标（`IconSettings`），右侧抽屉。
- 分区：主题（亮/暗）、布局、主色（Arco Settings 组件原生支持色板选择）。
- Arco Design Pro Settings 组件已实现主题色、圆角、边框模式等配置。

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

## 10. 性能基线

视觉设计**不能**以性能为代价。落地时注意：
- 阴影/模糊（backdrop-filter）克制使用，避免整页毛玻璃。
- 渐变仅用于登录品牌区等少量位置。
- Arco 图标按需引入（tree-shaking 友好），Lucide 通过 `@iconify/react` 按需加载。
- 图表组件（BizCharts/G2）按需引入，避免全量打包。
- 表格 >50 行考虑虚拟滚动。

---

## 11. 落地指引（团队执行清单）

### 11.1 Arco Design CSS 变量覆盖
项目通过 `settings.json` 的 `themeColor` 配置主色：
```json
{
  "themeColor": "#165DFF"
}
```
Vite 构建时将 `themeColor` 映射到 `--arcoblue-6`，Arco 变量体系自动生效。如需覆盖更多变量，在 `src/style/global.less` 中添加：
```less
body {
  // 示例：覆盖圆角
  // --border-radius-medium: 8px;
  // --border-radius-large: 12px;
}
```

### 11.2 组件样式覆盖
- 卡片样式在组件级 Less 文件中定义（如 `Dashboard.less`）。
- 侧边栏、顶栏样式在 `src/style/layout.module.less` 中定义。
- 使用 CSS Modules（`*.module.less`）避免样式冲突。

### 11.3 图标使用路径
1. **主图标**：直接从 `@arco-design/web-react/icon` 按需引入。
2. **补充图标**：安装 `@iconify/react`，按需引入 Lucide 图标。
3. 新页面一律用 Arco 图标；空状态/品牌插画可用 Lucide 补充。

### 11.4 字体引入
- 中文用系统字体栈，无需引入。
- 如需西文 Inter 字体，通过 `@fontsource/inter` 引入（可选）。

### 11.5 暗色模式
- Arco Design 原生支持暗色模式，通过 `document.body.setAttribute('arco-theme', 'dark')` 切换。
- 顶栏已有主题切换按钮（`IconMoonFill` / `IconSunFill`）。
- `src/utils/changeTheme.ts` 已实现主题切换逻辑。

---

## 12. 附录：Token 速查表（开发直接抄）

```
/* 主色 (Arco 蓝) */
--arcoblue-1:#E8F3FF  --arcoblue-2:#BEDAFF  --arcoblue-3:#94BFFF
--arcoblue-4:#6AA1FF  --arcoblue-5:#4080FF  --arcoblue-6:#165DFF(主)
--arcoblue-7:#0E42D2(hover)  --arcoblue-8:#072CA6(active)

/* 中性 (Arco 原生) */
--color-bg-1:#FFFFFF  --color-bg-2:#F7F8FA  --color-bg-3:#F2F3F5
--color-border:#E5E6EB  --color-border-2:#C9CDD4
--color-text-1:#1D2129  --color-text-2:#4E5969  --color-text-3:#86909C  --color-text-4:#C9CDD4

/* 语义 (Arco 原生) */
--green-6:#00B42A  --orange-6:#FF7D00  --red-6:#F53F3F  --arcoblue-6:#165DFF

/* 圆角 */
--radius-sm:4px  --radius-md:8px(Arco默认)  --radius-lg:12px  --radius-xl:16px  --radius-pill:999px

/* 间距 4px 基准 */ 4/8/12/16/20/24/32/40/48
/* 阴影 */
--shadow-sm:0 1px 2px rgba(0,0,0,.04)
--shadow-md:0 4px 12px rgba(0,0,0,.08)
--shadow-lg:0 12px 32px rgba(0,0,0,.12)
--shadow-focus:0 0 0 3px rgba(22,93,255,.20)

/* 字体 */ --font-sans:-apple-system,PingFang SC,Microsoft YaHei,...
/* 字号 */ display28/h1-22/h2-18/h3-16/body14/sm13/caption12
```

---

## 13. 已知样式偏差清单（待修复）

以下为当前代码与本规范的偏差，建议后续逐步修复：

| # | 偏差 | 当前值 | 规范值 | 位置 | 优先级 |
|---|------|--------|--------|------|--------|
| 1 | 列表页标题用 h3 | `<h3>` | `<h1>` | DeviceList, BrandList, UserList 等 ~15 个列表页 | 高 |
| 2 | Dashboard 卡片 hover 放大 | `transform: translateY(-2px)` | 仅微调 shadow，不位移 | `Dashboard.less` | 中 |
| 3 | 登录页品牌文案 | "Arco Design Pro" | "CIYO IT资产管理" | `login/index.tsx:17` | 中 |
| 4 | 顶栏品牌文案 | "Arco Pro" | "CIYO IT资产管理" | `components/NavBar/index.tsx:139` | 中 |
| 5 | 页脚品牌文案 | "Arco Design Pro" | "CIYO IT资产管理" | `components/Footer/index.tsx:11` | 中 |
| 6 | 设备状态色映射不一致 | in_use=arcoblue, scrapped=red | in_use=green, scrapped=gray | `DeviceList.tsx`, `DeviceDetail.tsx` | 中 |
| 7 | 登录页渐变色 | `#1d2129→#00308f` | 可保留或改为品牌蓝渐变 | `login/style/index.module.less` | 低 |
| 8 | Dashboard 卡片圆角 | 8px | 8px（符合规范） | `Dashboard.less` | — |
| 9 | 侧边栏宽度 | 220px | 220px（符合规范） | `settings.json` | — |
| 10 | 顶栏高度 | 60px | 60px（符合规范） | `layout.module.less` | — |
| 11 | 主色 | #165DFF | #165DFF（符合规范） | `settings.json` | — |

---

> 文档结束。执行中遇到边界模糊处，以「温暖、克制、可信」三原则裁决；重大分歧回到本文档第 1 章确认。
