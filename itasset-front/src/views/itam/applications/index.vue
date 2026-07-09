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
              <el-button type="primary" icon="ele-Plus" @click="handleAdd" v-ripple v-hasPermi="['itam:apply:add']">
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
          <template #applyTypeDesc="{ row }">
            <el-tag :type="getApplyTypeTagType(row.applyType)">{{ row.applyTypeDesc }}</el-tag>
          </template>
          <template #statusDesc="{ row }">
            <el-tag :type="getStatusTagType(row.status)">{{ row.statusDesc }}</el-tag>
          </template>
          <template #operation="{ row }">
            <el-button link type="primary" @click="handleView(row)" v-hasPermi="['itam:apply:query']">
              {{ $t('common.view') }}
            </el-button>
            <el-button link type="success" @click="handleApprove(row)" v-if="row.status === 'pending'" v-hasPermi="['itam:apply:approve']">
              批准
            </el-button>
            <el-button link type="danger" @click="handleReject(row)" v-if="row.status === 'pending'" v-hasPermi="['itam:apply:approve']">
              拒绝
            </el-button>
          </template>
        </ArtTable>
      </ElCard>
    </div>

    <el-dialog :title="dialogTitle" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="申请单号" prop="applyNo">
              <el-input v-model="form.applyNo" placeholder="自动生成" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请类型" prop="applyType">
              <el-select v-model="form.applyType" placeholder="请选择申请类型">
                <el-option label="设备领用" value="device" />
                <el-option label="配件申领" value="accessory" />
                <el-option label="维修申请" value="repair" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="资源类型" prop="itemType">
              <el-select v-model="form.itemType" placeholder="请选择资源类型">
                <el-option label="设备" value="device" />
                <el-option label="配件" value="accessory" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="资源ID" prop="itemId">
              <el-input v-model="form.itemId" placeholder="请输入资源ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数量" prop="quantity">
              <el-input-number v-model="form.quantity" :min="1" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="申请原因" prop="reason">
              <el-input v-model="form.reason" type="textarea" placeholder="请输入申请原因" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
          <el-button :loading="saveLoading" type="primary" @click="submitForm">
            {{ saveLoading ? $t('common.saving') : $t('common.submit') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, useTemplateRef } from 'vue'
  import {
    addApplications,
    approveApplications,
    ApplicationsEntity,
    getApplications,
    pageApplications,
    rejectApplications
  } from '@/api/itam/applications'
  import { useTable } from '@/hooks/core/useTable'
  import { MessageUtil } from '@/utils/messageUtil'
  import { useI18n } from 'vue-i18n'
  import { ElMessageBox } from 'element-plus'

  defineOptions({ name: 'applications' })

  const { t } = useI18n()

  const showSearch = ref(true)

  const searchForm = ref({
    applyNo: undefined,
    applyType: undefined,
    status: undefined
  })

  const searchFormItems = computed(() => [
    {
      label: '申请单号',
      key: 'applyNo',
      type: 'input',
      placeholder: '请输入申请单号',
      clearable: true
    },
    {
      label: '申请类型',
      key: 'applyType',
      type: 'select',
      placeholder: '请选择申请类型',
      options: [
        { label: '设备领用', value: 'device' },
        { label: '配件申领', value: 'accessory' },
        { label: '维修申请', value: 'repair' }
      ]
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      placeholder: '请选择状态',
      options: [
        { label: '待审批', value: 'pending' },
        { label: '已批准', value: 'approved' },
        { label: '已拒绝', value: 'rejected' },
        { label: '已完成', value: 'completed' }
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
      apiFn: pageApplications,
      apiParams: {
        current: 1,
        size: 10,
        ...searchForm.value
      },
      columnsFactory: () => [
        { prop: 'applyNo', label: '申请单号', minWidth: 160 },
        { prop: 'applyTypeDesc', label: '申请类型', minWidth: 120, useSlot: true },
        { prop: 'itemTypeDesc', label: '资源类型', minWidth: 100 },
        { prop: 'quantity', label: '数量', minWidth: 80 },
        { prop: 'applicantName', label: '申请人', minWidth: 120 },
        { prop: 'statusDesc', label: '状态', minWidth: 100, useSlot: true },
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

  const getApplyTypeTagType = (type: string) => {
    const map: Record<string, string> = {
      device: 'primary',
      accessory: 'success',
      repair: 'warning'
    }
    return map[type] || 'info'
  }

  const getStatusTagType = (status: string) => {
    const map: Record<string, string> = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
      completed: 'info'
    }
    return map[status] || 'info'
  }

  const open = ref(false)
  const form = ref<ApplicationsEntity>({
    id: undefined,
    applyNo: '',
    applyType: '',
    itemType: '',
    itemId: undefined,
    quantity: 1,
    applicantId: undefined,
    reason: ''
  })
  const formRules = ref({
    applyType: [{ required: true, message: '申请类型不能为空', trigger: 'change' }],
    itemType: [{ required: true, message: '资源类型不能为空', trigger: 'change' }],
    quantity: [{ required: true, message: '数量不能为空', trigger: 'change' }]
  })
  const formRef = useTemplateRef('formRef')
  const dialogTitle = ref('')
  const saveLoading = ref(false)

  const handleAdd = () => {
    form.value = {
      id: undefined,
      applyNo: '',
      applyType: '',
      itemType: '',
      itemId: undefined,
      quantity: 1,
      applicantId: undefined,
      reason: ''
    }
    open.value = true
    dialogTitle.value = '添加申请'
  }

  const handleView = (row: any) => {
    getApplications(row.id).then((data: ApplicationsEntity) => {
      form.value = data
      open.value = true
      dialogTitle.value = '申请详情'
    })
  }

  const handleApprove = (row: any) => {
    ElMessageBox.prompt('请输入审批意见', '审批确认', {
      confirmButtonText: '批准',
      cancelButtonText: '取消',
      inputValue: '同意'
    }).then(({ value }) => {
      approveApplications(row.id, value).then(() => {
        MessageUtil.success('审批成功')
        refreshData()
      })
    }).catch(() => {})
  }

  const handleReject = (row: any) => {
    ElMessageBox.prompt('请输入拒绝原因', '拒绝确认', {
      confirmButtonText: '拒绝',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(({ value }) => {
      rejectApplications(row.id, value).then(() => {
        MessageUtil.success('已拒绝')
        refreshData()
      })
    }).catch(() => {})
  }

  const submitForm = () => {
    formRef.value!.validate((valid: boolean) => {
      if (valid) {
        saveLoading.value = true
        const { id, ...data } = form.value
        addApplications(data as ApplicationsEntity)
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
