<!-- 图标组件（基于 Element Plus Icons） -->
<template>
  <el-icon v-if="iconName" :class="['art-svg-icon', $attrs.class]" v-bind="restAttrs" aria-hidden="true">
    <component :is="iconName" />
  </el-icon>
</template>

<script setup lang="ts">
  import { computed, useAttrs } from 'vue'
  import * as ElIcons from '@element-plus/icons-vue'
  import { riToElIcon, normalizeIcon } from '@/utils/ui/iconMapping'

  defineOptions({ name: 'ArtSvgIcon' })

  // 过滤掉 class（已移到 :class），保留其他属性透传
  const attrs = useAttrs()
  const restAttrs = computed(() => {
    const { class: _c, ...rest } = attrs as Record<string, unknown>
    return rest
  })

  const props = defineProps<{ icon?: string }>()

  /**
   * 解析出 Element Plus 图标组件名
   * 1. 已是 Element 图标 key（如 'User'）→ 直接返回
   * 2. ri:xxx-line 格式 → 通过映射表转为 Element 图标名
   * 3. 简短名（如 'user'）→ 自动补 -line 后走映射表
   * 4. 无法识别 → 返回 undefined（让 el-icon 为空，避免错误）
   */
  const iconName = computed(() => {
    const raw = props.icon
    if (!raw) return undefined

    // 1. 直接是 Element 图标 key（首字母大写、无冒号）
    if (!raw.includes(':') && /^[A-Z]/.test(raw)) {
      return (ElIcons as Record<string, any>)[raw] ? raw : undefined
    }

    // 2/3. 通过映射表查找
    const normalized = normalizeIcon(raw) // ri:xxx-line
    const elName = riToElIcon(normalized)
    if (elName && (ElIcons as Record<string, any>)[elName]) {
      return elName
    }

    // 4. 未识别则警告
    if (typeof console !== 'undefined') {
      console.warn(`[ArtSvgIcon] 未识别的图标: ${raw}`)
    }
    return undefined
  })
</script>
