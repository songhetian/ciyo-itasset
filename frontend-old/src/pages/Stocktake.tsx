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
  Tag,
  Popconfirm
} from '@arco-design/web-react'
import { Plus, Search, Scan, RefreshCw } from '@arco-design/web-react/icon'
import * as xlsx from 'xlsx'
import { getStocktakeList, createStocktake, scanStocktake, closeStocktake } from '@/api/stocktake'
import { getDeptList } from '@/api/dept'
import { getCategoryList } from '@/api/category'
import { getUserList } from '@/api/user'

const { Title } = Typography

export function StocktakePage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [scanModalVisible, setScanModalVisible] = useState(false)
  const [scanningId, setScanningId] = useState<number | null>(null)
  const [scanDeviceNo, setScanDeviceNo] = useState('')
  const [form] = Form.useForm()

  const { data: stocktakes, isLoading } = useQuery({
    queryKey: ['stocktakes'],
    queryFn: () => getStocktakeList({ pageNum: 1, pageSize: 100 })
  })

  const { data: depts } = useQuery({ queryKey: ['depts'], queryFn: () => getDeptList({ pageNum: 1, pageSize: 100 }) })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => getCategoryList({ pageNum: 1, pageSize: 100 }) })
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: () => getUserList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createStocktake,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocktakes'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const scanMutation = useMutation({
    mutationFn: ({ id, deviceNo }: { id: number; deviceNo: string }) => scanStocktake(id, deviceNo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocktakes'] })
      setScanModalVisible(false)
      setScanningId(null)
      setScanDeviceNo('')
    }
  })

  const closeMutation = useMutation({
    mutationFn: closeStocktake,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocktakes'] })
    }
  })

  const handleAdd = () => {
    form.resetFields()
    setModalVisible(true)
  }

  const handleScan = (id: number) => {
    setScanningId(id)
    setScanModalVisible(true)
  }

  const handleClose = (id: number) => {
    closeMutation.mutate(id)
  }

  const handleSubmit = async () => {
    const values = await form.validate()
    createMutation.mutate(values)
  }

  const handleScanSubmit = () => {
    if (scanningId) {
      scanMutation.mutate({ id: scanningId, deviceNo: scanDeviceNo })
    }
  }

  const handleExport = () => {
    const data = stocktakes?.list?.map((item: any) => ({
      '盘点名称': item.name,
      '部门': item.deptName,
      '分类': item.categoryName || '-',
      '状态': item.status,
      '负责人': item.managerName,
      '开始日期': item.startDate,
      '结束日期': item.endDate || '-',
      '创建时间': item.createdAt
    })) || []

    const ws = xlsx.utils.json_to_sheet(data)
    const wb = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(wb, ws, '盘点记录')
    xlsx.writeFile(wb, '盘点记录.xlsx')
  }

  const columns = [
    { title: '盘点名称', dataIndex: 'name', key: 'name' },
    { title: '部门', dataIndex: 'deptName', key: 'deptName' },
    { title: '分类', dataIndex: 'categoryName', key: 'categoryName' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'PENDING': 'orange',
          'IN_PROGRESS': 'blue',
          'COMPLETED': 'green'
        }
        return <Tag color={colorMap[status]}>{status}</Tag>
      }
    },
    { title: '负责人', dataIndex: 'managerName', key: 'managerName' },
    { title: '开始日期', dataIndex: 'startDate', key: 'startDate' },
    { title: '结束日期', dataIndex: 'endDate', key: 'endDate' },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {record.status === 'IN_PROGRESS' && (
            <Button size="small" type="primary" onClick={() => handleScan(record.id)}>
              <Scan />扫描
            </Button>
          )}
          {record.status !== 'COMPLETED' && (
            <Popconfirm title="确定关闭?" onConfirm={() => handleClose(record.id)}>
              <Button size="small" type="outline"><RefreshCw />关闭</Button>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title heading={4}>盘点管理</Title>
        <Space>
          <Input prefix={<Search />} placeholder="搜索" style={{ width: 200 }} />
          <Button onClick={handleExport}>导出Excel</Button>
          <Button type="primary" onClick={handleAdd}><Plus />新增盘点</Button>
        </Space>
      </div>

      <Table
        loading={isLoading}
        columns={columns}
        data={stocktakes?.list || []}
        rowKey="id"
        pagination={{
          total: stocktakes?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title="新增盘点"
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        okText="保存"
      >
        <Form form={form}>
          <Form.Item field="name" label="盘点名称" rules={[{ required: true }]}>
            <Input placeholder="请输入盘点名称" />
          </Form.Item>
          <Form.Item field="deptId" label="部门" rules={[{ required: true }]}>
            <Select placeholder="请选择部门">
              {depts?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="categoryId" label="分类">
            <Select placeholder="请选择分类">
              {categories?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="managerId" label="负责人" rules={[{ required: true }]}>
            <Select placeholder="请选择负责人">
              {users?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.nickName}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="startDate" label="开始日期" rules={[{ required: true }]}>
            <DatePicker placeholder="请选择开始日期" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="扫描设备"
        visible={scanModalVisible}
        onOk={handleScanSubmit}
        onCancel={() => {
          setScanModalVisible(false)
          setScanningId(null)
          setScanDeviceNo('')
        }}
        okText="扫描"
      >
        <Form>
          <Form.Item label="设备编号">
            <Input
              value={scanDeviceNo}
              onChange={setScanDeviceNo}
              placeholder="请输入设备编号"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}