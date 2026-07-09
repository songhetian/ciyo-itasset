/**
 * 图标库：基于 Element Plus Icons
 *
 * - allIcons: Element Plus 图标名列表（PascalCase 形式，如 'User'、'Cpu'）
 *            供 icon-select 组件、数据库配置使用。
 * - riToElIcon / normalizeIcon: 见 iconMapping.ts，处理 ri:xxx 兼容。
 */

import * as ElIcons from '@element-plus/icons-vue'

/** Element Plus Icons 完整列表（PascalCase 形式） */
export const allIcons: string[] = Object.keys(ElIcons)
  .filter((k) => /^[A-Z]/.test(k))
  .sort()

/** 兼容旧代码：保留 remixIcons 名字（实际值是 Element 图标名） */
export const remixIcons = allIcons
