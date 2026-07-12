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
  Tag,
  Popconfirm
} from '@arco-design/web-react'
import { Plus, CheckCircle, CloseCircle, Search } from '@arco-design/web-react/es/icon'
import * as xlsx from 'xlsx'
import { getApplyList, createApply, approveApply, rejectApply } from '@/api/apply'
import { getDeviceList } from '@/api/device'
import { getAccessoryList } from '@/api/accessory'

const { Title } = Typography

export function ApplyPage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [approveModalVisible, setApproveModalVisible] = useState(false)
  const [approvingId, setApprovingId] = useState<number | null>(null)
  const [approveComment, setApproveComment] = useState('')

  const { data: applies, isLoading } = useQuery({
    queryKey: ['applies'],
    queryFn: () => getApplyList({ pageNum: 1, pageSize: 100 })
  })

  const { data: devices } = useQuery({ queryKey: ['devices'], queryFn: () => getDeviceList({ pageNum: 1, pageSize: 100 }) })
  const { data: accessories } = useQuery({ queryKey: ['accessories'], queryFn: () => getAccessoryList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createApply,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applies'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const approveMutation = useMutation({
    mutationFn: ({ id, comment }: { id: number; comment?: string }) => approveApply(id, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applies'] })
      setApproveModalVisible(false)
      setApprovingId(null)
      setApproveComment('')
    }
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, comment }: { id: number; comment?: string }) => rejectApply(id, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applies'] })
    }
  })

  const handleAdd = () => {
    form.resetFields()
    setModalVisible(true)
  }

  const handleApprove = (id: number) => {
    setApprovingId(id)
    setApproveModalVisible(true)
  }

  const handleReject = (id: number) => {
    rejectMutation.mutate({ id, comment: '' })
  }

  const handleSubmit = async () => {
    const values = await form.validate()
    createMutation.mutate(values)
  }

  const handleApproveSubmit = () => {
    if (approvingId) {
      approveMutation.mutate({ id: approvingId, comment: approveComment })
    }
  }

  const handleExport = () => {
    const data = applies?.list?.map((item: any) => ({
      '申请类型': item.type,
      '标题': item.title,
      '设备编号': item.deviceNo,
      '设备名称': item.deviceName,
      '配件名称': item.accessoryName,
      '数量': item.quantity,
      '申请人': item.userName,
      '部门': item.deptName,
      '申请理由': item.reason,
      '状态': item.status,
      '审批人': item.approverName || '-',
      '审批时间': item.approveTime || '-',
      '审批意见': item.approveComment || '-'
    })) || []

    const ws = xlsx.utils.json_to_sheet(data)
    const wb = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(wb, ws, '申请记录')
    xlsx.writeFile(wb, '申请记录.xlsx')
  }

  const columns = [
    {
      title: '申请类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const typeMap: Record<string, { label: string; color: string }> = {
          'DEVICE': { label: '设备领用', color: 'blue' },
          'ACCESSORY': { label: '配件申领', color: 'green' },
          'MAINTENANCE': { label: '维修申请', color: 'orange' }
        }
        const info = typeMap[type] || { label: type, color: 'gray' }
        return <Tag color={info.color}>{info.label}</Tag>
      }
    },
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo' },
    { title: '设备名称', dataIndex: 'deviceName', key: 'deviceName' },
    { title: '配件名称', dataIndex: 'accessoryName', key: 'accessoryName' },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    { title: '申请人', dataIndex: 'userName', key: 'userName' },
    { title: '部门', dataIndex: 'deptName', key: 'deptName' },
    { title: '申请理由', dataIndex: 'reason', key: 'reason' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'PENDING': 'orange',
          'APPROVED': 'green',
          'COMPLETED': 'blue',
          'REJECTED': 'red'
        }
        return <Tag color={colorMap[status]}>{status}</Tag>
      }
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {record.status === 'PENDING' && (
            <>
              <Button size="small" type="primary" onClick={() => handleApprove(record.id)}>
                <CheckCircle />审批通过
              </Button>
              <Popconfirm title="确定拒绝?" onConfirm={() => handleReject(record.id)}>
                <Button size="small" type="outline" status="danger">
                  <CloseCircle />拒绝
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title heading={4}>申请管理</Title>
        <Space>
          <Input prefix={<Search />} placeholder="搜索" style={{ width: 200 }} />
          <Button onClick={handleExport}>导出Excel</Button>
          <Button type="primary" onClick={handleAdd}><Plus />新增申请</Button>
        </Space>
      </div>

      <Table
        loading={isLoading}
        columns={columns}
        data={applies?.list || []}
        rowKey="id"
        pagination={{
          total: applies?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title="新增申请"
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        okText="提交"
      >
        <Form form={form}>
          <Form.Item field="type" label="申请类型" rules={[{ required: true }]}>
            <Select placeholder="请选择申请类型">
              <Select.Option value="DEVICE">设备领用</Select.Option>
              <Select.Option value="ACCESSORY">配件申领</Select.Option>
              <Select.Option value="MAINTENANCE">维修申请</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item field="title" label="标题" rules={[{ required: true }]}>
            <Input placeholder="请输入标题" />
          </Form.Item>
          <Form.Item field="deviceId" label="设备">
            <Select placeholder="请选择设备">
              {devices?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.deviceNo} - {item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="accessoryId" label="配件">
            <Select placeholder="请选择配件">
              {accessories?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="quantity" label="数量">
            <Input type="number" placeholder="请输入数量" />
          </Form.Item>
          <Form.Item field="reason" label="申请理由">
            <Input.TextArea placeholder="请输入申请理由" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="审批通过"
        visible={approveModalVisible}
        onOk={handleApproveSubmit}
        onCancel={() => {
          setApproveModalVisible(false)
          setApprovingId(null)
          setApproveComment('')
        }}
        okText="确认"
      >
        <Form>
          <Form.Item label="审批意见">
            <Input.TextArea
              value={approveComment}
              onChange={setApproveComment}
              placeholder="请输入审批意见（可选）"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}