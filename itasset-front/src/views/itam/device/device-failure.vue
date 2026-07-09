<template>
  <div class="log-page art-full-height">
    <div class="flex flex-col h-full">
      <ArtSearchBar
        v-if="showSearch"
        ref="searchBarRef"
        v-model="searchForm"
        :items="searchFormItems"
        @reset="resetSearchParams"
        @search="handleSearch"
      >
      </ArtSearchBar>
      <ElCard
        class="art-table-card flex flex-col flex-1 min-h-0"
        shadow="never"
        :style="{ 'margin-top': showSearch ? '12px' : '0' }"
      >
        <ArtTableHeader
          v-model:columns="columnChecks"
          v-model:showSearchBar="showSearch"
          :loading="loading"
          @refresh="refreshData"
        >
          <template #left>
            <ElSpace wrap>
              <el-button v-hasPermi="['itam:fault:export']" icon="ele-Download" v-ripple @click="handleExport">
                {{ $t('common.export') }}
              </el-button>
            </ElSpace>
          </template>
        </ArtTableHeader>

        <!-- Table -->
        <ArtTable
          class="flex-1"
          :loading="loading"
          :data="data"
          :columns="columns"
          :pagination="pagination"
          @selection-change="handleSelectionChange"
          @pagination:size-change="handleSizeChange"
          @pagination:current-change="handleCurrentChange"
        >
          <template #statusDesc="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="dark">{{ row.statusDesc }}</el-tag>
          </template>
          <template #operation="{ row }">
            <el-button v-if="row.status !== FailureStatus.RESOLVED" type="primary" text @click="handleResolve(row)">
              解决
            </el-button>
          </template>
        </ArtTable>
      </ElCard>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { ElMessageBox } from 'element-plus'
  import { useTable } from '@/hooks/core/useTable'
  import { download } from '@/utils/business'
  import { useI18n } from 'vue-i18n'
  import { AssetType, FailureStatus } from '@/api/itam/enums'

  defineOptions({
    name: 'DeviceFailure'
  })

  const { t } = useI18n()

  const showSearch = ref(true)

  const selectedRows = ref<any[]>([])

  const searchForm = ref({
    targetType: AssetType.DEVICE,
    targetId: undefined,
    failureName: undefined
  })

  // 表单配置
  const searchFormItems = computed(() => [
    {
      label: '故障名称',
      key: 'failureName',
      type: 'input',
      placeholder: '请输入故障名称',
      clearable: true
    },
    {
      label: '设备名称',
      key: 'targetName',
      type: 'input',
      placeholder: '请输入设备名称',
      clearable: true
    }
  ])

  const {
    columns,
    columnChecks,
    data,
    loading,
    getData,
    pagination,
    searchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: () => Promise.resolve({ records: [], total: 0 }),
      apiParams: {
        current: 1,
        size: 10,
        ...searchForm.value
      },
      columnsFactory: () => [
        { type: 'selection' },
        { prop: 'failureName', label: '故障名称', minWidth: 150 },
        { prop: 'targetName', label: '设备名称', minWidth: 150 },
        { prop: 'failureDescription', label: '详细描述', minWidth: 200 },
        { prop: 'failureDate', label: '故障时间', minWidth: 160 },
        { prop: 'statusDesc', label: '状态', minWidth: 100, useSlot: true },
        { prop: 'reportedByName', label: '报告人', minWidth: 120 },
        { prop: 'resolvedByName', label: '解决人', minWidth: 120 },
        { prop: 'resolvedDate', label: '解决时间', minWidth: 160 },
        { prop: 'notes', label: '备注', minWidth: 160 },
        { prop: 'operation', label: '操作', width: 100, useSlot: true, minWidth: 100, fixed: 'right' }
      ]
    }
  })

  const searchBarRef = ref()
  const resolveModalRef = ref()

  const handleResolve = (row: any) => {
  }

  const handleSearch = () => {
    searchBarRef.value.validate().then(() => {
      Object.assign(searchParams, searchForm.value)
      getData()
    })
  }

  const handleSelectionChange = (selection: any[]): void => {
    selectedRows.value = selection
  }

  const getStatusType = (status: number | string) => {
    const statusMap: Record<string, '' | 'success' | 'warning' | 'info' | 'danger'> = {
      [FailureStatus.PENDING]: 'danger',
      [FailureStatus.PROCESSING]: 'warning',
      [FailureStatus.RESOLVED]: 'success',
      [FailureStatus.SCRAPPED]: 'info'
    }
    return statusMap[String(status)] || 'info'
  }

  const exportLoading = ref(false)
  const handleExport = () => {
    ElMessageBox.confirm(t('common.exportConfirm'), t('common.warning'), {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    })
      .then(async () => {
        try {
          exportLoading.value = true
        } catch (error) {
          console.error('导出失败:', error)
        } finally {
          exportLoading.value = false
        }
      })
      .catch(() => {})
  }
</script>

<style scoped lang="scss">
  .log-page {
    padding: 16px;
  }
</style>
