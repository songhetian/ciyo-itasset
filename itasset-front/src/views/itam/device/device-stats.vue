<template>
  <div class="device-stats p-4">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <ArtStatsCard title="设备总数" :count="summary.total" icon="ri:device-line" icon-style="bg-blue-500" />
      <ArtStatsCard title="已到期" :count="summary.expired" icon="ri:alarm-warning-line" icon-style="bg-red-500" />
      <ArtStatsCard title="即将到期" :count="summary.soonToExpire" icon="ri:error-warning-line" icon-style="bg-orange-500" />
      <ArtStatsCard title="已报废" :count="summary.scrapped" icon="ri:delete-bin-line" icon-style="bg-gray-500" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch, onMounted } from 'vue'
  import { getDeviceSummary, type DeviceSummaryVO } from '@/api/itam/device'
  import ArtStatsCard from '@/components/core/cards/art-stats-card/index.vue'

  interface Props {
    isActive?: boolean
  }

  const props = defineProps<Props>()

  const summary = ref<DeviceSummaryVO>({
    total: 0,
    expired: 0,
    scrapped: 0,
    soonToExpire: 0
  })

  const loadData = async () => {
    // 获取概要统计
    getDeviceSummary()
      .then((res) => {
        if (res) {
          summary.value = res
        }
      })
      .catch((err) => {
        console.error('DeviceStats: 概要统计失败', err)
      })
  }

  onMounted(() => {
    if (props.isActive) {
      loadData()
    }
  })

  watch(
    () => props.isActive,
    (val) => {
      if (val) {
        loadData()
      }
    }
  )
</script>

<style scoped lang="scss">
  .device-stats {
    background-color: var(--el-bg-color);
  }
</style>
