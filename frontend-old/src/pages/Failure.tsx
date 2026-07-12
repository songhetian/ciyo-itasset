import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Space,
  Typography,
  Tag
} from '@arco-design/web-react'
import { Plus, Search, Wrench, CheckCircle } from '@arco-design/web-react/es/icon'
import * as xlsx from 'xlsx'
import { getFailureList, createFailure, processFailure, resolveFailure } from '@/api/failure'
import { getDeviceList } from '@/api/device'

const { Title } = Typography

export function FailurePage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  const { data: failures, isLoading } = useQuery({
    queryKey: ['failures'],
    queryFn: () => getFailureList({ pageNum: 1, pageSize: 100 })
  })

  const { data: devices } = useQuery({ queryKey: ['devices'], queryFn: () => getDeviceList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createFailure,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['failures'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const processMutation = useMutation({
    mutationFn: processFailure,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['failures'] })
    }
  })

  const resolveMutation = useMutation({
    mutationFn: resolveFailure,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['failures'] })
    }
  })

  const handleAdd = () => {
    form.resetFields()
    setModalVisible(true)
  }

  const handleProcess = (id: number) => {
    processMutation.mutate(id)
  }

  const handleResolve = (id: number) => {
    resolveMutation.mutate(id)
  }

  const handleSubmit = async () => {
    const values = await form.validate()
    createMutation.mutate(values)
  }

  const handleExport = () => {
    const data = failures?.list?.map((item: any) => ({
      '设备编号': item.deviceNo,
      '设备名称': item.deviceName,
      '故障名称': item.failureName,
      '故障描述': item.failureDescription || '-',
      '故障日期': item.failureDate,
      '状态': item.status,
      '上报人': item.reportedName || '-',
      '处理人': item.resolvedName || '-',
      '处理日期': item.resolvedDate || '-'
    })) || []

    const ws = xlsx.utils.json_to_sheet(data)
    const wb = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(wb, ws, '故障记录')
    xlsx.writeFile(wb, '故障记录.xlsx')
  }

  const columns = [
    { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo' },
    { title: '设备名称', dataIndex: 'deviceName', key: 'deviceName' },
    { title: '故障名称', dataIndex: 'failureName', key: 'failureName' },
    { title: '故障描述', dataIndex: 'failureDescription', key: 'failureDescription' },
    { title: '故障日期', dataIndex: 'failureDate', key: 'failureDate' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'REPORTED': 'orange',
          'PROCESSING': 'blue',
          'RESOLVED': 'green',
          'CLOSED': 'gray'
        }
        return <Tag color={colorMap[status]}>{status}</Tag>
      }
    },
    { title: '上报人', dataIndex: 'reportedName', key: 'reportedName' },
    { title: '处理人', dataIndex: 'resolvedName', key: 'resolvedName' },
    { title: '处理日期', dataIndex: 'resolvedDate', key: 'resolvedDate' },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {record.status === 'REPORTED' && (
            <Button size="small" type="primary" onClick={() => handleProcess(record.id)}>
              <Wrench />开始处理
            </Button>
          )}
          {record.status === 'PROCESSING' && (
            <Button size="small" type="primary" status="success" onClick={() => handleResolve(record.id)}>
              <CheckCircle />处理完成
            </Button>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title heading={4}>故障管理</Title>
        <Space>
          <Input prefix={<Search />} placeholder="搜索" style={{ width: 200 }} />
          <Button onClick={handleExport}>导出Excel</Button>
          <Button type="primary" onClick={handleAdd}><Plus />上报故障</Button>
        </Space>
      </div>

      <Table
        loading={isLoading}
        columns={columns}
        data={failures?.list || []}
        rowKey="id"
        pagination={{
          total: failures?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title="上报故障"
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        okText="提交"
      >
        <Form form={form}>
          <Form.Item field="deviceId" label="设备" rules={[{ required: true }]}>
            <Select placeholder="请选择设备">
              {devices?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.deviceNo} - {item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="failureName" label="故障名称" rules={[{ required: true }]}>
            <Input placeholder="请输入故障名称" />
          </Form.Item>
          <Form.Item field="failureDescription" label="故障描述">
            <Input.TextArea placeholder="请输入故障描述" />
          </Form.Item>
          <Form.Item field="failureDate" label="故障日期" rules={[{ required: true }]}>
            <DatePicker placeholder="请选择故障日期" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}