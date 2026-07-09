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
              <el-button type="primary" icon="ele-Plus" @click="handleAdd" v-ripple v-hasPermi="['itam:repair:add']">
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
            <el-button link type="primary" @click="handleView(row)" v-hasPermi="['itam:repair:query']">
              {{ $t('common.view') }}
            </el-button>
            <el-button link type="success" @click="handleStart(row)" v-if="row.status === 'pending'" v-hasPermi="['itam:repair:handle']">
              开始维修
            </el-button>
            <el-button link type="primary" @click="handleComplete(row)" v-if="row.status === 'in_progress'" v-hasPermi="['itam:repair:handle']">
              完成维修
            </el-button>
          </template>
        </ArtTable>
      </ElCard>
    </div>

    <el-dialog :title="dialogTitle" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="维修单号" prop="repairNo">
              <el-input v-model="form.repairNo" placeholder="自动生成" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备ID" prop="deviceId">
              <el-input v-model="form.deviceId" placeholder="请输入设备ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维修类型" prop="repairType">
              <el-select v-model="form.repairType" placeholder="请选择维修类型">
                <el-option label="硬件维修" value="HARDWARE" />
                <el-option label="软件维护" value="SOFTWARE" />
                <el-option label="网络维修" value="NETWORK" />
                <el-option label="其他" value="GENERAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联故障ID">
              <el-input v-model="form.faultId" placeholder="请输入故障ID" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="维修描述" prop="description">
              <el-input v-model="form.description" type="textarea" placeholder="请输入维修描述" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.status === 'completed'" :span="12">
            <el-form-item label="维修费用">
              <el-input v-model="form.repairCost" placeholder="维修费用" disabled />
            </el-form-item>
          </el-col>
          <el-col v-if="form.status === 'completed'" :span="24">
            <el-form-item label="维修结果">
              <el-input v-model="form.resultDesc" type="textarea" placeholder="维修结果" disabled />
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

    <el-dialog title="完成维修" v-model="completeOpen" width="500px" append-to-body>
      <el-form ref="completeRef" :model="completeForm" label-width="80px">
        <el-form-item label="维修费用">
          <el-input-number v-model="completeForm.cost" :precision="2" placeholder="请输入维修费用" />
        </el-form-item>
        <el-form-item label="维修结果">
          <el-input v-model="completeForm.resultDesc" type="textarea" placeholder="请输入维修结果" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="completeOpen = false">{{ $t('common.cancel') }}</el-button>
          <el-button :loading="completeLoading" type="primary" @click="submitComplete">
            {{ completeLoading ? '完成中' : '确认完成' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, useTemplateRef } from 'vue'
  import {
    addRepairs,
    completeRepairs,
    getRepairs,
    pageRepairs,
    RepairsEntity,
    startRepairs
  } from '@/api/itam/repairs'
  import { useTable } from '@/hooks/core/useTable'
  import { MessageUtil } from '@/utils/messageUtil'
  import { useI18n } from 'vue-i18n'

  defineOptions({ name: 'repairs' })

  const { t } = useI18n()

  const showSearch = ref(true)

  const searchForm = ref({
    repairNo: undefined,
    deviceId: undefined,
    status: undefined
  })

  const searchFormItems = computed(() => [
    {
      label: '维修单号',
      key: 'repairNo',
      type: 'input',
      placeholder: '请输入维修单号',
      clearable: true
    },
    {
      label: '设备ID',
      key: 'deviceId',
      type: 'input',
      placeholder: '请输入设备ID',
      clearable: true
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      placeholder: '请选择状态',
      options: [
        { label: '待处理', value: 'pending' },
        { label: '维修中', value: 'in_progress' },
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
      apiFn: pageRepairs,
      apiParams: {
        current: 1,
        size: 10,
        ...searchForm.value
      },
      columnsFactory: () => [
        { prop: 'repairNo', label: '维修单号', minWidth: 160 },
        { prop: 'deviceName', label: '设备名称', minWidth: 150 },
        { prop: 'deviceNo', label: '设备编号', minWidth: 150 },
        { prop: 'repairType', label: '维修类型', minWidth: 100 },
        { prop: 'applicantName', label: '申请人', minWidth: 120 },
        { prop: 'repairmanName', label: '维修人', minWidth: 120 },
        { prop: 'statusDesc', label: '状态', minWidth: 100, useSlot: true },
        { prop: 'repairCost', label: '维修费用', minWidth: 120 },
        { prop: 'createTime', label: '创建时间', minWidth: 160 },
        {
          prop: 'operation',
          label: t('system.noticeLog.operation'),
          useSlot: true,
          minWidth: 160,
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
  const form = ref<RepairsEntity>({
    id: undefined,
    repairNo: '',
    deviceId: undefined,
    faultId: undefined,
    repairType: '',
    applicantId: undefined,
    description: '',
    repairmanId: undefined,
    status: ''
  })
  const formRules = ref({
    deviceId: [{ required: true, message: '设备ID不能为空', trigger: 'change' }],
    description: [{ required: true, message: '维修描述不能为空', trigger: 'blur' }]
  })
  const formRef = useTemplateRef('formRef')
  const dialogTitle = ref('')
  const saveLoading = ref(false)

  const handleAdd = () => {
    isView.value = false
    form.value = {
      id: undefined,
      repairNo: '',
      deviceId: undefined,
      faultId: undefined,
      repairType: '',
      applicantId: undefined,
      description: '',
      repairmanId: undefined,
      status: ''
    }
    open.value = true
    dialogTitle.value = '新建维修单'
  }

  const handleView = (row: any) => {
    isView.value = true
    getRepairs(row.id).then((data: RepairsEntity) => {
      form.value = data
      open.value = true
      dialogTitle.value = '维修详情'
    }).catch(() => {})
  }

  const handleStart = (row: any) => {
    startRepairs(row.id).then(() => {
      MessageUtil.success('已开始维修')
      refreshData()
    }).catch(() => {})
  }

  const completeOpen = ref(false)
  const completeForm = ref({ cost: '', resultDesc: '' })
  const completeRef = useTemplateRef('completeRef')
  const completeLoading = ref(false)
  const currentCompleteId = ref(0)

  const handleComplete = (row: any) => {
    currentCompleteId.value = row.id
    completeForm.value = { cost: '', resultDesc: '' }
    completeOpen.value = true
  }

  const submitComplete = () => {
    completeLoading.value = true
    completeRepairs(currentCompleteId.value, completeForm.value.cost, completeForm.value.resultDesc)
      .then(() => {
        MessageUtil.success('维修完成')
        completeOpen.value = false
        refreshData()
      })
      .catch(() => {})
      .finally(() => {
        completeLoading.value = false
      })
  }

  const submitForm = () => {
    formRef.value!.validate((valid: boolean) => {
      if (valid) {
        saveLoading.value = true
        const { id, ...data } = form.value
        addRepairs(data as RepairsEntity)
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
