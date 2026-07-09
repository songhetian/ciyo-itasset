<template>
  <div class="min-h-full w-full bg-gray-50 text-gray-900 p-6 md:p-8 font-sans overflow-y-auto custom-scrollbar">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-1 text-gray-900 tracking-tight">
        {{ greeting }}，{{ username }}
      </h1>
      <p class="text-gray-500 text-sm">管理您的IT设备和申请</p>
    </div>

    <!-- Top Stats Row -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
      <div
        v-for="(card, i) in statCards"
        :key="i"
        class="stat-card group"
        :class="`stat-card-${card.color}`"
      >
        <div class="stat-card-bg">
          <el-icon :size="120" class="stat-card-deco">
            <component :is="card.icon" />
          </el-icon>
        </div>
        <div class="stat-card-body">
          <div class="stat-card-head">
            <div class="stat-card-icon">
              <el-icon :size="20">
                <component :is="card.icon" />
              </el-icon>
            </div>
            <span class="stat-card-tag" :class="card.tagClass">
              {{ card.tagText }}
            </span>
          </div>
          <div class="stat-card-label">{{ card.label }}</div>
          <div class="stat-card-value">{{ card.value }}</div>
          <div class="stat-card-detail" :title="card.detail">{{ card.detail }}</div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
      <button
        v-for="(act, i) in quickActions"
        :key="i"
        type="button"
        class="quick-action group"
        :class="`quick-action-${act.color}`"
        @click="act.onClick"
      >
        <div class="quick-action-icon">
          <el-icon :size="22">
            <component :is="act.icon" />
          </el-icon>
        </div>
        <span class="quick-action-label">{{ act.label }}</span>
        <span class="quick-action-arrow">
          <el-icon :size="14"><ArrowRight /></el-icon>
        </span>
      </button>
    </div>

    <!-- Requests List -->
    <div class="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 min-h-[400px] shadow-sm">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-lg font-bold mb-1 text-gray-900">我的申请</h2>
          <p class="text-xs text-gray-500">查看您提交的申请记录</p>
        </div>
        <button
          class="text-xs text-gray-400 hover:text-blue-600 flex items-center gap-1 transition-colors"
          @click="showAllRequestsModal = true"
        >
          查看全部
          <el-icon :size="14"><ArrowRight /></el-icon>
        </button>
      </div>

      <div v-if="requestList.length > 0" class="flex flex-col gap-5">
        <div
          v-for="req in requestList"
          :key="req.id"
          class="req-item"
        >
          <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-3">
            <div class="flex items-center gap-3 flex-wrap">
              <span class="text-xs font-mono text-gray-400 tracking-wider">{{ req.id }}</span>
              <span class="text-gray-200">|</span>
              <span class="text-sm font-medium text-gray-700">{{ req.type }}</span>
              <div
                class="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border"
                :class="getStatusClass(req.status)"
              >
                <el-icon :size="12">
                  <component :is="getStatusIcon(req.status)" />
                </el-icon>
                <span>{{ req.statusText }}</span>
              </div>
            </div>
            <!-- Date for Mobile -->
            <div class="text-xs text-gray-400 md:hidden">
              <div class="mb-1 text-gray-500">申请日期</div>
              {{ req.date }}
            </div>
          </div>

          <div class="flex justify-between items-start">
            <div class="space-y-2">
              <div>
                <div class="text-xs text-gray-400 mb-1">申请物品</div>
                <div class="text-sm font-medium text-gray-900">{{ req.requestedItem }}</div>
              </div>
              <div v-if="req.allocatedItem">
                <div class="text-xs text-blue-400 mb-1">分配资产</div>
                <div class="text-sm font-medium text-blue-600">{{ req.allocatedItem }}</div>
              </div>
              <div>
                <div class="text-xs text-gray-400 mb-1">申请原因</div>
                <div class="text-sm text-gray-500">{{ req.reason }}</div>
              </div>
              <div v-if="req.approvalNote">
                <div class="text-xs mb-1" :class="req.status === 'rejected' ? 'text-red-400' : 'text-gray-400'">
                  {{ req.status === 'rejected' ? '拒绝原因' : '审批备注' }}
                </div>
                <div class="text-sm" :class="req.status === 'rejected' ? 'text-red-500' : 'text-gray-500'">
                  {{ req.approvalNote }}
                </div>
              </div>
            </div>

            <!-- Date for Desktop -->
            <div class="hidden md:block text-right shrink-0">
              <div class="text-xs text-gray-400 mb-1">申请日期</div>
              <div class="text-sm font-medium text-gray-900">{{ req.date }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="flex flex-col items-center justify-center py-16 text-center">
        <div class="w-20 h-20 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center mb-4">
          <el-icon :size="36" class="text-gray-300">
            <Box />
          </el-icon>
        </div>
        <div class="text-gray-500 font-medium">暂无申请记录</div>
        <div class="text-xs text-gray-400 mt-1">您还没有提交过任何资产申请</div>
      </div>
    </div>
    <!-- Request Modal -->
    <DeviceRequestModal v-model:visible="showRequestModal" @success="refreshData" />
    <!-- Repair Modal -->
    <DeviceRepairModal v-model:visible="showRepairModal" @success="refreshData" />
    <!-- Return Modal -->
    <DeviceReturnModal v-model:visible="showReturnModal" @success="refreshData" />
    <!-- All Requests Modal -->
    <AllRequestsModal v-model:visible="showAllRequestsModal" />
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import { Monitor, Bell, Sunny, Timer, Tools, RefreshRight, Service, ArrowRight, Box, Clock, CircleCheck, CircleClose, QuestionFilled, Plus } from '@element-plus/icons-vue'
  import { useUserStore } from '@/store/modules/user'
  import { getPersonalStats, getMyRequests, type PersonalStatsVO, type AssetRequestsVO } from '@/api/itam/personal'
  import DeviceRequestModal from './components/DeviceRequestModal.vue'
  import DeviceRepairModal from './components/DeviceRepairModal.vue'
  import AllRequestsModal from './components/AllRequestsModal.vue'
  import DeviceReturnModal from './components/DeviceReturnModal.vue'

  const userStore = useUserStore()
  const username = computed(() => userStore.getUserInfo.userName || '用户')

  const greeting = computed(() => {
    const hour = new Date().getHours()
    if (hour < 6) return '夜深了'
    if (hour < 12) return '早上好'
    if (hour < 14) return '中午好'
    if (hour < 18) return '下午好'
    return '晚上好'
  })

  const stats = ref<PersonalStatsVO>({
    deviceCount: 0,
    deviceDetail: '加载中...',
    pendingRequestCount: 0,
    pendingRequestDetail: '-',
    daysInUse: 0,
    daysInUseDetail: '-',
    expiringCount: 0,
    expiringDetail: '-'
  })

  /**
   * 顶部 4 个统计卡片（柔和多色）
   */
  const statCards = computed(() => [
    {
      label: '我的设备',
      value: stats.value.deviceCount,
      detail: stats.value.deviceDetail,
      icon: Monitor,
      color: 'blue',
      tagText: '正常',
      tagClass: 'tag-green'
    },
    {
      label: '待处理申请',
      value: stats.value.pendingRequestCount,
      detail: stats.value.pendingRequestDetail,
      icon: Bell,
      color: 'amber',
      tagText: stats.value.pendingRequestCount > 0 ? '审核中' : '无',
      tagClass: stats.value.pendingRequestCount > 0 ? 'tag-amber' : 'tag-green'
    },
    {
      label: '使用天数',
      value: stats.value.daysInUse,
      detail: stats.value.daysInUseDetail,
      icon: Sunny,
      color: 'cyan',
      tagText: '使用中',
      tagClass: 'tag-cyan'
    },
    {
      label: '即将到期',
      value: stats.value.expiringCount,
      detail: stats.value.expiringDetail,
      icon: Timer,
      color: 'purple',
      tagText: stats.value.expiringCount > 0 ? '即将到期' : '无需续借',
      tagClass: stats.value.expiringCount > 0 ? 'tag-purple' : 'tag-gray'
    }
  ])

  const showRequestModal = ref(false)
  const showRepairModal = ref(false)
  const showReturnModal = ref(false)
  const showAllRequestsModal = ref(false)

  const quickActions = [
    { label: '设备申请', icon: Plus, color: 'blue', onClick: () => (showRequestModal.value = true) },
    { label: '故障报修', icon: Tools, color: 'amber', onClick: () => (showRepairModal.value = true) },
    { label: '设备归还', icon: RefreshRight, color: 'green', onClick: () => (showReturnModal.value = true) },
    { label: '联系客服', icon: Service, color: 'purple', onClick: handleCustomerService }
  ]

  // 映射后的展示对象接口
  interface ViewRequestItem {
    id: string
    type: string
    status: string
    statusText: string
    requestedItem: string
    allocatedItem?: string
    date: string
    reason: string
    approvalNote?: string
  }

  const requestList = ref<ViewRequestItem[]>([])

  const refreshData = async () => {
    try {
      const [statsRes, reqRes] = await Promise.all([getPersonalStats(), getMyRequests({ current: 1, size: 5 })])
      stats.value = statsRes

      requestList.value = (reqRes.records || []).map((req: AssetRequestsVO) => ({
        id: req.requestNo || `REQ-${req.id}`,
        type: getTypeLabel(req.itemType),
        status: req.status,
        statusText: getStatusLabel(req.status),
        requestedItem: req.itemName
          ? `${req.categoryName ? req.categoryName + ' ' : ''}${req.itemName}`
          : `${req.categoryName || getTypeLabel(req.itemType)} (未分配)`,
        allocatedItem: req.allocatedItemName,
        date: formatDate(req.createTime),
        reason: req.reason || '无',
        approvalNote: req.approvalNote
      }))
    } catch (error) {
      console.error(error)
    }
  }

  function handleCustomerService() {
    ElMessage.info('暂无在线客服，如有问题请联系管理员')
  }

  onMounted(() => {
    refreshData()
  })

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      device: '设备申请',
      accessory: '配件申请',
      consumable: '耗材申请',
      license: '软件申请',
      service: '服务申请',
      other: '其他申请'
    }
    return map[type] || '资产申请'
  }

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      pending: '待处理',
      approved: '已批准',
      rejected: '已拒绝',
      canceled: '已取消'
    }
    return map[status] || status
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 border-amber-200 text-amber-600'
      case 'approved':
        return 'bg-green-50 border-green-200 text-green-600'
      case 'rejected':
      case 'canceled':
        return 'bg-red-50 border-red-200 text-red-500'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return Clock
      case 'approved':
        return CircleCheck
      case 'rejected':
      case 'canceled':
        return CircleClose
      default:
        return QuestionFilled
    }
  }

  // 格式化日期为本地格式
  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return '-'
    try {
      const date = new Date(dateStr)
      if (isNaN(date.getTime())) return '-'
      return new Intl.DateTimeFormat('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(date)
    } catch {
      return '-'
    }
  }
</script>

<style scoped>
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.1);
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: rgba(0, 0, 0, 0.2);
  }

  /* ============ 顶部统计卡（柔和多色） ============ */
  .stat-card {
    position: relative;
    overflow: hidden;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.04);
    border-radius: 16px;
    padding: 20px 22px;
    transition: transform 0.35s ease, box-shadow 0.35s ease;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
  }
  .stat-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.06);
  }
  .stat-card-bg {
    position: absolute;
    right: -32px;
    bottom: -32px;
    transform: rotate(15deg);
    opacity: 0.45;
    transition: transform 0.5s ease, opacity 0.5s ease;
    pointer-events: none;
  }
  .stat-card:hover .stat-card-bg {
    transform: rotate(-8deg) scale(1.08);
    opacity: 0.6;
  }
  .stat-card-deco {
    display: block;
  }
  .stat-card-body {
    position: relative;
    z-index: 1;
  }
  .stat-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 18px;
  }
  .stat-card-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.3s ease;
  }
  .stat-card:hover .stat-card-icon {
    transform: scale(1.08) rotate(-4deg);
  }
  .stat-card-tag {
    font-size: 10px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    letter-spacing: 0.02em;
  }
  .tag-green {
    background: rgba(34, 197, 94, 0.1);
    color: rgb(22, 163, 74);
  }
  .tag-amber {
    background: rgba(245, 158, 11, 0.1);
    color: rgb(217, 119, 6);
  }
  .tag-cyan {
    background: rgba(6, 182, 212, 0.1);
    color: rgb(8, 145, 178);
  }
  .tag-purple {
    background: rgba(168, 85, 247, 0.1);
    color: rgb(147, 51, 234);
  }
  .tag-gray {
    background: rgba(107, 114, 128, 0.1);
    color: rgb(107, 114, 128);
  }
  .stat-card-label {
    font-size: 12px;
    color: rgb(107, 114, 128);
    font-weight: 500;
    margin-bottom: 4px;
  }
  .stat-card-value {
    font-size: 30px;
    font-weight: 700;
    color: rgb(17, 24, 39);
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin-bottom: 10px;
    font-variant-numeric: tabular-nums;
  }
  .stat-card-detail {
    font-size: 12px;
    color: rgb(156, 163, 175);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* 蓝 / 琥珀 / 青 / 紫 主题 */
  .stat-card-blue .stat-card-bg {
    color: rgba(59, 130, 246, 0.12);
  }
  .stat-card-blue .stat-card-icon {
    background: linear-gradient(135deg, #dbeafe, #eff6ff);
    color: #2563eb;
  }
  .stat-card-amber .stat-card-bg {
    color: rgba(245, 158, 11, 0.14);
  }
  .stat-card-amber .stat-card-icon {
    background: linear-gradient(135deg, #fef3c7, #fffbeb);
    color: #d97706;
  }
  .stat-card-cyan .stat-card-bg {
    color: rgba(6, 182, 212, 0.14);
  }
  .stat-card-cyan .stat-card-icon {
    background: linear-gradient(135deg, #cffafe, #ecfeff);
    color: #0891b2;
  }
  .stat-card-purple .stat-card-bg {
    color: rgba(168, 85, 247, 0.14);
  }
  .stat-card-purple .stat-card-icon {
    background: linear-gradient(135deg, #f3e8ff, #faf5ff);
    color: #9333ea;
  }

  /* ============ 快捷操作 ============ */
  .quick-action {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.04);
    border-radius: 16px;
    padding: 22px 20px;
    display: flex;
    align-items: center;
    gap: 14px;
    cursor: pointer;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    text-align: left;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
  }
  .quick-action:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.05);
  }
  .quick-action-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform 0.3s ease;
  }
  .quick-action:hover .quick-action-icon {
    transform: scale(1.06) rotate(-4deg);
  }
  .quick-action-label {
    font-size: 14px;
    font-weight: 500;
    color: rgb(55, 65, 81);
    flex: 1;
  }
  .quick-action-arrow {
    color: rgb(209, 213, 219);
    transition: color 0.3s ease, transform 0.3s ease;
  }
  .quick-action:hover .quick-action-arrow {
    color: var(--brand);
    transform: translateX(3px);
  }
  .quick-action-blue .quick-action-icon {
    background: linear-gradient(135deg, #dbeafe, #eff6ff);
    color: #2563eb;
  }
  .quick-action-amber .quick-action-icon {
    background: linear-gradient(135deg, #fef3c7, #fffbeb);
    color: #d97706;
  }
  .quick-action-green .quick-action-icon {
    background: linear-gradient(135deg, #d1fae5, #ecfdf5);
    color: #059669;
  }
  .quick-action-purple .quick-action-icon {
    background: linear-gradient(135deg, #f3e8ff, #faf5ff);
    color: #9333ea;
  }

  /* ============ 申请列表项 ============ */
  .req-item {
    border-bottom: 1px solid rgb(243, 244, 246);
    padding-bottom: 20px;
  }
  .req-item:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
</style>
