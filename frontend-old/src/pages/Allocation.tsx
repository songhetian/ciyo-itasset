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
import { Plus, Search, RefreshCw } from '@arco-design/web-react/es/icon'
import * as xlsx from 'xlsx'
import { getAllocationList, createAllocation, returnAllocation } from '@/api/allocation'
import { getDeviceList } from '@/api/device'
import { getAccessoryList } from '@/api/accessory'
import { getUserList } from '@/api/user'

const { Title } = Typography

export function AllocationPage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  const { data: allocations, isLoading } = useQuery({
    queryKey: ['allocations'],
    queryFn: () => getAllocationList({ pageNum: 1, pageSize: 100 })
  })

  const { data: devices } = useQuery({ queryKey: ['devices'], queryFn: () => getDeviceList({ pageNum: 1, pageSize: 100 }) })
  const { data: accessories } = useQuery({ queryKey: ['accessories'], queryFn: () => getAccessoryList({ pageNum: 1, pageSize: 100 }) })
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: () => getUserList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createAllocation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allocations'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const returnMutation = useMutation({
    mutationFn: returnAllocation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allocations'] })
    }
  })

  const handleAdd = () => {
    form.resetFields()
    setModalVisible(true)
  }

  const handleReturn = (id: number) => {
    returnMutation.mutate(id)
  }

  const handleSubmit = async () => {
    const values = await form.validate()
    createMutation.mutate(values)
  }

  const handleExport = () => {
    const data = allocations?.list?.map((item: any) => ({
      '分配类型': item.type,
      '设备编号': item.deviceNo,
      '设备名称': item.deviceName,
      '配件名称': item.accessoryName,
      '数量': item.quantity,
      '分配人': item.userName,
      '部门': item.deptName,
      '分配时间': item.allocateTime,
      '归还时间': item.returnTime || '-',
      '状态': item.status
    })) || []

    const ws = xlsx.utils.json_to_sheet(data)
    const wb = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(wb, ws, '分配记录')
    xlsx.writeFile(wb, '分配记录.xlsx')
  }

  const columns = [
    {
      title: '分配类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'DEVICE' ? 'blue' : 'green'}>
          {type === 'DEVICE' ? '设备分配' : '配件分配'}
        </Tag>
      )
    },
    { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo' },
    { title: '设备名称', dataIndex: 'deviceName', key: 'deviceName' },
    { title: '配件名称', dataIndex: 'accessoryName', key: 'accessoryName' },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    { title: '分配人', dataIndex: 'userName', key: 'userName' },
    { title: '部门', dataIndex: 'deptName', key: 'deptName' },
    { title: '分配时间', dataIndex: 'allocateTime', key: 'allocateTime' },
    { title: '归还时间', dataIndex: 'returnTime', key: 'returnTime' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'RESERVED': 'orange',
          'ACTIVE': 'green',
          'RETURNED': 'gray'
        }
        return <Tag color={colorMap[status]}>{status}</Tag>
      }
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {record.status === 'ACTIVE' && (
            <Popconfirm title="确定归还?" onConfirm={() => handleReturn(record.id)}>
              <Button size="small" type="outline"><RefreshCw />归还</Button>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title heading={4}>分配管理</Title>
        <Space>
          <Input prefix={<Search />} placeholder="搜索" style={{ width: 200 }} />
          <Button onClick={handleExport}>导出Excel</Button>
          <Button type="primary" onClick={handleAdd}><Plus />新增分配</Button>
        </Space>
      </div>

      <Table
        loading={isLoading}
        columns={columns}
        data={allocations?.list || []}
        rowKey="id"
        pagination={{
          total: allocations?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title="新增分配"
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        okText="保存"
      >
        <Form form={form}>
          <Form.Item field="type" label="分配类型" rules={[{ required: true }]}>
            <Select placeholder="请选择分配类型">
              <Select.Option value="DEVICE">设备分配</Select.Option>
              <Select.Option value="ACCESSORY">配件分配</Select.Option>
            </Select>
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
          <Form.Item field="userId" label="分配人" rules={[{ required: true }]}>
            <Select placeholder="请选择用户">
              {users?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.nickName}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="remark" label="备注">
            <Input.TextArea placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}