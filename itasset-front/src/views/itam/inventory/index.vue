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
      />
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
              <el-button type="primary" icon="ele-Plus" @click="handleAdd" v-ripple v-hasPermi="['itam:inventory:add']">
                {{ $t('common.add') }}
              </el-button>
            </ElSpace>
          </template>
        </ArtTableHeader>

        <ArtTable
          class="flex-1"
          :loading="loading"
          :data="data"
          :columns="columns"
          :pagination="pagination"
          @pagination:size-change="handleSizeChange"
          @pagination:current-change="handleCurrentChange"
        >
          <template #statusDesc="{ row }">
            <el-tag :type="getStatusTagType(row.status)">{{ row.statusDesc }}</el-tag>
          </template>
          <template #operation="{ row }">
            <el-button link type="primary" @click="handleView(row)" v-hasPermi="['itam:inventory:query']">
              {{ $t('common.view') }}
            </el-button>
            <el-button link type="success" @click="handleStart(row)" v-if="row.status === 'pending'" v-hasPermi="['itam:inventory:handle']">
              开始盘点
            </el-button>
            <el-button link type="primary" @click="handleComplete(row)" v-if="row.status === 'in_progress'" v-hasPermi="['itam:inventory:handle']">
              完成盘点
            </el-button>
            <el-button link type="info" @click="handleViewDetails(row)" v-hasPermi="['itam:inventory:query']">
              查看明细
            </el-button>
          </template>
        </ArtTable>
      </ElCard>
    </div>

    <el-dialog :title="dialogTitle" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="任务单号" prop="taskNo">
              <el-input v-model="form.taskNo" placeholder="自动生成" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入任务名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门ID" prop="deptId">
              <el-input v-model="form.deptId" placeholder="请输入部门ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="盘点日期" prop="inventoryDate">
              <el-date-picker v-model="form.inventoryDate" type="date" placeholder="选择盘点日期" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
          <el-button v-if="!isView" :loading="saveLoading" type="primary" @click="submitForm">
            {{ saveLoading ? $t('common.saving') : $t('common.submit') }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="盘点明细" v-model="detailsOpen" width="800px" append-to-body>
      <ArtTable
        :loading="detailsLoading"
        :data="detailsData"
        :columns="detailsColumns"
        showPagination
        :pagination="{
          pageSize: 10,
          currentPage: detailsCurrentPage,
          total: detailsTotal
        }"
        @pagination:size-change="handleDetailsSizeChange"
        @pagination:current-change="handleDetailsCurrentChange"
      >
      </ArtTable>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, useTemplateRef } from 'vue'
  import {
    addInventoryTasks,
    completeInventoryTasks,
    getInventoryDetails,
    getInventoryTasks,
    InventoryDetailsEntity,
    InventoryTasksEntity,
    pageInventoryTasks,
    startInventoryTasks
  } from '@/api/itam/inventory'
  import { useTable } from '@/hooks/core/useTable'
  import { MessageUtil } from '@/utils/messageUtil'
  import { useI18n } from 'vue-i18n'

  defineOptions({ name: 'inventory' })

  const { t } = useI18n()

  const showSearch = ref(true)

  const searchForm = ref({
    taskNo: undefined,
    status: undefined
  })

  const searchFormItems = computed(() => [
    {
      label: '任务单号',
      key: 'taskNo',
      type: 'input',
      placeholder: '请输入任务单号',
      clearable: true
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      placeholder: '请选择状态',
      options: [
        { label: '待盘点', value: 'pending' },
        { label: '盘点中', value: 'in_progress' },
        { label: '已完成', value: 'completed' },
        { label: '已取消', value: 'cancelled' }
      ]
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
      apiFn: pageInventoryTasks,
      apiParams: {
        current: 1,
        size: 10,
        ...searchForm.value
      },
      columnsFactory: () => [
        { prop: 'taskNo', label: '任务单号', minWidth: 160 },
        { prop: 'deptName', label: '部门名称', minWidth: 150 },
        { prop: 'inventoryDate', label: '盘点日期', minWidth: 120 },
        { prop: 'creatorName', label: '创建人', minWidth: 120 },
        { prop: 'totalCount', label: '总数量', minWidth: 100 },
        { prop: 'shortageCount', label: '盘亏数量', minWidth: 100 },
        { prop: 'statusDesc', label: '状态', minWidth: 100, useSlot: true },
        { prop: 'createTime', label: '创建时间', minWidth: 160 },
        {
          prop: 'operation',
          label: t('system.noticeLog.operation'),
          useSlot: true,
          minWidth: 200,
          fixed: 'right'
        }
      ]
    }
  })

  const searchBarRef = ref()

  const handleSearch = () => {
    searchBarRef.value.validate().then(() => {
      Object.assign(searchParams, searchForm.value)
      getData()
    })
  }

  const getStatusTagType = (status: string) => {
    const map: Record<string, string> = {
      pending: 'warning',
      in_progress: 'primary',
      completed: 'success',
      cancelled: 'info'
    }
    return map[status] || 'info'
  }

  const open = ref(false)
  const isView = ref(false)
  const form = ref<InventoryTasksEntity>({
    id: undefined,
    taskNo: '',
    name: '',
    deptId: undefined,
    inventoryDate: '',
    creatorId: undefined,
    status: '',
    remark: ''
  })
  const formRules = ref({
    name: [{ required: true, message: '任务名称不能为空', trigger: 'blur' }],
    deptId: [{ required: true, message: '部门ID不能为空', trigger: 'change' }],
    inventoryDate: [{ required: true, message: '盘点日期不能为空', trigger: 'change' }]
  })
  const formRef = useTemplateRef('formRef')
  const dialogTitle = ref('')
  const saveLoading = ref(false)

  const handleAdd = () => {
    isView.value = false
    form.value = {
      id: undefined,
      taskNo: '',
      name: '',
      deptId: undefined,
      inventoryDate: '',
      creatorId: undefined,
      status: '',
      remark: ''
    }
    open.value = true
    dialogTitle.value = '新建盘点任务'
  }

  const handleView = (row: any) => {
    isView.value = true
    getInventoryTasks(row.id).then((data: InventoryTasksEntity) => {
      form.value = data
      open.value = true
      dialogTitle.value = '盘点详情'
    }).catch(() => {})
  }

  const handleStart = (row: any) => {
    startInventoryTasks(row.id).then(() => {
      MessageUtil.success('已开始盘点')
      refreshData()
    }).catch(() => {})
  }

  const handleComplete = (row: any) => {
    completeInventoryTasks(row.id).then(() => {
      MessageUtil.success('盘点完成')
      refreshData()
    }).catch(() => {})
  }

  const detailsOpen = ref(false)
  const detailsLoading = ref(false)
  const detailsData = ref<InventoryDetailsEntity[]>([])
  const detailsCurrentPage = ref(1)
  const detailsTotal = ref(0)

  const detailsColumns = computed(() => [
    { prop: 'deviceNo', label: '设备编号', minWidth: 150 },
    { prop: 'deviceName', label: '设备名称', minWidth: 150 },
    { prop: 'resultDesc', label: '盘点结果', minWidth: 100 },
    { prop: 'checkerName', label: '盘点人', minWidth: 120 },
    { prop: 'remark', label: '备注', minWidth: 200 },
    { prop: 'checkTime', label: '盘点时间', minWidth: 160 }
  ])

  const handleViewDetails = (row: any) => {
    detailsLoading.value = true
    getInventoryDetails(row.id, 1, 10).then((res: any) => {
      detailsData.value = res.records || []
      detailsTotal.value = res.total || 0
      detailsOpen.value = true
    }).catch(() => {})
    .finally(() => {
      detailsLoading.value = false
    })
  }

  const handleDetailsSizeChange = (size: number) => {
    detailsCurrentPage.value = 1
  }

  const handleDetailsCurrentChange = (page: number) => {
    detailsCurrentPage.value = page
  }

  const submitForm = () => {
    formRef.value!.validate((valid: boolean) => {
      if (valid) {
        saveLoading.value = true
        const { id, ...data } = form.value
        addInventoryTasks(data as InventoryTasksEntity)
          .then(() => {
            MessageUtil.success(t('common.addSuccess'))
            open.value = false
            refreshData()
          })
          .catch(() => {})
          .finally(() => {
            saveLoading.value = false
          })
      }
    })
  }

  const cancel = () => {
    open.value = false
  }
</script>

<style scoped lang="scss">
  .log-page {
    padding: 16px;
  }
</style>
