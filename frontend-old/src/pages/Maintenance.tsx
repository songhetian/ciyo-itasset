import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Typography,
  Tag
} from '@arco-design/web-react'
import { Plus, Search, CheckCircle } from '@arco-design/web-react/es/icon'
import * as xlsx from 'xlsx'
import { getMaintenanceList, createMaintenance, completeMaintenance } from '@/api/maintenance'
import { getDeviceList } from '@/api/device'
import { getFailureList } from '@/api/failure'

const { Title } = Typography

export function MaintenancePage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  const { data: maintenances, isLoading } = useQuery({
    queryKey: ['maintenances'],
    queryFn: () => getMaintenanceList({ pageNum: 1, pageSize: 100 })
  })

  const { data: devices } = useQuery({ queryKey: ['devices'], queryFn: () => getDeviceList({ pageNum: 1, pageSize: 100 }) })
  const { data: failures } = useQuery({ queryKey: ['failures'], queryFn: () => getFailureList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createMaintenance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenances'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const completeMutation = useMutation({
    mutationFn: completeMaintenance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenances'] })
    }
  })

  const handleAdd = () => {
    form.resetFields()
    setModalVisible(true)
  }

  const handleComplete = (id: number) => {
    completeMutation.mutate(id)
  }

  const handleSubmit = async () => {
    const values = await form.validate()
    createMutation.mutate(values)
  }

  const handleExport = () => {
    const data = maintenances?.list?.map((item: any) => ({
      '设备编号': item.deviceNo,
      '设备名称': item.deviceName,
      '关联故障': item.failureName || '-',
      '维修类型': item.maintenanceType,
      '描述': item.description || '-',
      '状态': item.status,
      '负责人': item.assigneeName || '-',
      '完成时间': item.completeTime || '-',
      '创建时间': item.createdAt
    })) || []

    const ws = xlsx.utils.json_to_sheet(data)
    const wb = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(wb, ws, '维修记录')
    xlsx.writeFile(wb, '维修记录.xlsx')
  }

  const columns = [
    { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo' },
    { title: '设备名称', dataIndex: 'deviceName', key: 'deviceName' },
    { title: '关联故障', dataIndex: 'failureName', key: 'failureName' },
    {
      title: '维修类型',
      dataIndex: 'maintenanceType',
      key: 'maintenanceType',
      render: (type: string) => (
        <Tag color={type === 'REPAIR' ? 'orange' : 'blue'}>
          {type === 'REPAIR' ? '维修' : '保养'}
        </Tag>
      )
    },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'PENDING': 'orange',
          'IN_PROGRESS': 'blue',
          'COMPLETED': 'green',
          'CANCELLED': 'gray'
        }
        return <Tag color={colorMap[status]}>{status}</Tag>
      }
    },
    { title: '负责人', dataIndex: 'assigneeName', key: 'assigneeName' },
    { title: '完成时间', dataIndex: 'completeTime', key: 'completeTime' },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {record.status === 'IN_PROGRESS' && (
            <Button size="small" type="primary" status="success" onClick={() => handleComplete(record.id)}>
              <CheckCircle />完成维修
            </Button>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title heading={4}>维修管理</Title>
        <Space>
          <Input prefix={<Search />} placeholder="搜索" style={{ width: 200 }} />
          <Button onClick={handleExport}>导出Excel</Button>
          <Button type="primary" onClick={handleAdd}><Plus />新增维修</Button>
        </Space>
      </div>

      <Table
        loading={isLoading}
        columns={columns}
        data={maintenances?.list || []}
        rowKey="id"
        pagination={{
          total: maintenances?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title="新增维修"
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        okText="保存"
      >
        <Form form={form}>
          <Form.Item field="deviceId" label="设备" rules={[{ required: true }]}>
            <Select placeholder="请选择设备">
              {devices?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.deviceNo} - {item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="failureId" label="关联故障">
            <Select placeholder="请选择故障">
              {failures?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.failureName}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="maintenanceType" label="维修类型" rules={[{ required: true }]}>
            <Select placeholder="请选择维修类型">
              <Select.Option value="REPAIR">维修</Select.Option>
              <Select.Option value="MAINTENANCE">保养</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item field="description" label="描述">
            <Input.TextArea placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}