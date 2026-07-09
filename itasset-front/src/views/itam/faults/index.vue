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
              <el-button type="primary" icon="ele-Plus" @click="handleAdd" v-ripple v-hasPermi="['itam:fault:add']">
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
            <el-button link type="primary" @click="handleView(row)" v-hasPermi="['itam:fault:query']">
              {{ $t('common.view') }}
            </el-button>
            <el-button link type="success" @click="handleHandle(row)" v-if="row.status === 'reported' || row.status === 'processing'" v-hasPermi="['itam:fault:handle']">
              处理
            </el-button>
            <el-button link type="info" @click="handleClose(row)" v-if="row.status !== 'closed'" v-hasPermi="['itam:fault:close']">
              关闭
            </el-button>
          </template>
        </ArtTable>
      </ElCard>
    </div>

    <el-dialog :title="dialogTitle" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="故障单号" prop="faultNo">
              <el-input v-model="form.faultNo" placeholder="自动生成" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备ID" prop="deviceId">
              <el-input v-model="form.deviceId" placeholder="请输入设备ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="故障类型" prop="faultType">
              <el-select v-model="form.faultType" placeholder="请选择故障类型">
                <el-option label="硬件故障" value="HARDWARE" />
                <el-option label="软件故障" value="SOFTWARE" />
                <el-option label="网络故障" value="NETWORK" />
                <el-option label="其他" value="GENERAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="故障描述" prop="description">
              <el-input v-model="form.description" type="textarea" placeholder="请输入故障描述" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.status === 'resolved'" :span="24">
            <el-form-item label="处理结果">
              <el-input v-model="form.handleResult" type="textarea" placeholder="处理结果" disabled />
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

    <el-dialog title="处理故障" v-model="handleOpen" width="500px" append-to-body>
      <el-form ref="handleRef" :model="handleForm" label-width="80px">
        <el-form-item label="处理结果">
          <el-input v-model="handleForm.result" type="textarea" placeholder="请输入处理结果" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleOpen = false">{{ $t('common.cancel') }}</el-button>
          <el-button :loading="handleLoading" type="primary" @click="submitHandle">
            {{ handleLoading ? '处理中' : '确认处理' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, useTemplateRef } from 'vue'
  import {
    addFaults,
    closeFaults,
    FaultsEntity,
    getFaults,
    handleFaults,
    pageFaults
  } from '@/api/itam/faults'
  import { useTable } from '@/hooks/core/useTable'
  import { MessageUtil } from '@/utils/messageUtil'
  import { useI18n } from 'vue-i18n'
  import { ElMessageBox } from 'element-plus'

  defineOptions({ name: 'faults' })

  const { t } = useI18n()

  const showSearch = ref(true)

  const searchForm = ref({
    faultNo: undefined,
    deviceId: undefined,
    status: undefined
  })

  const searchFormItems = computed(() => [
    {
      label: '故障单号',
      key: 'faultNo',
      type: 'input',
      placeholder: '请输入故障单号',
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
        { label: '已上报', value: 'reported' },
        { label: '处理中', value: 'processing' },
        { label: '已解决', value: 'resolved' },
        { label: '已关闭', value: 'closed' }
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
      apiFn: pageFaults,
      apiParams: {
        current: 1,
        size: 10,
        ...searchForm.value
      },
      columnsFactory: () => [
        { prop: 'faultNo', label: '故障单号', minWidth: 160 },
        { prop: 'deviceName', label: '设备名称', minWidth: 150 },
        { prop: 'deviceNo', label: '设备编号', minWidth: 150 },
        { prop: 'faultType', label: '故障类型', minWidth: 100 },
        { prop: 'description', label: '故障描述', minWidth: 200 },
        { prop: 'reporterName', label: '上报人', minWidth: 120 },
        { prop: 'statusDesc', label: '状态', minWidth: 100, useSlot: true },
        { prop: 'handlerName', label: '处理人', minWidth: 120 },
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
      reported: 'warning',
      processing: 'primary',
      resolved: 'success',
      closed: 'info'
    }
    return map[status] || 'info'
  }

  const open = ref(false)
  const isView = ref(false)
  const form = ref<FaultsEntity>({
    id: undefined,
    faultNo: '',
    deviceId: undefined,
    faultType: '',
    description: '',
    reporterId: undefined,
    status: ''
  })
  const formRules = ref({
    deviceId: [{ required: true, message: '设备ID不能为空', trigger: 'change' }],
    description: [{ required: true, message: '故障描述不能为空', trigger: 'blur' }]
  })
  const formRef = useTemplateRef('formRef')
  const dialogTitle = ref('')
  const saveLoading = ref(false)

  const handleAdd = () => {
    isView.value = false
    form.value = {
      id: undefined,
      faultNo: '',
      deviceId: undefined,
      faultType: '',
      description: '',
      reporterId: undefined,
      status: ''
    }
    open.value = true
    dialogTitle.value = '上报故障'
  }

  const handleView = (row: any) => {
    isView.value = true
    getFaults(row.id).then((data: FaultsEntity) => {
      form.value = data
      open.value = true
      dialogTitle.value = '故障详情'
    })
  }

  const handleOpen = ref(false)
  const handleForm = ref({ result: '' })
  const handleRef = useTemplateRef('handleRef')
  const handleLoading = ref(false)
  const currentHandleId = ref(0)

  const handleHandle = (row: any) => {
    currentHandleId.value = row.id
    handleForm.value = { result: '' }
    handleOpen.value = true
  }

  const submitHandle = () => {
    if (!handleForm.value.result) {
      MessageUtil.warning('请输入处理结果')
      return
    }
    handleLoading.value = true
    handleFaults(currentHandleId.value, handleForm.value.result)
      .then(() => {
        MessageUtil.success('处理成功')
        handleOpen.value = false
        refreshData()
      })
      .catch(() => {})
      .finally(() => {
        handleLoading.value = false
      })
  }

  const handleClose = (row: any) => {
    ElMessageBox.confirm('确认关闭此故障单？', '关闭确认', {
      confirmButtonText: '关闭',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      closeFaults(row.id).then(() => {
        MessageUtil.success('已关闭')
        refreshData()
      })
    }).catch(() => {})
  }

  const submitForm = () => {
    formRef.value!.validate((valid: boolean) => {
      if (valid) {
        saveLoading.value = true
        const { id, ...data } = form.value
        addFaults(data as FaultsEntity)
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
