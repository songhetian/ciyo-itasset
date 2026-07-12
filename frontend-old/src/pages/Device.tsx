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
import { Plus, Edit, Delete, Search } from '@arco-design/web-react/es/icon'
import * as xlsx from 'xlsx'
import { getDeviceList, createDevice, updateDevice, deleteDevice } from '@/api/device'
import { getCategoryList } from '@/api/category'
import { getBrandList } from '@/api/brand'
import { getDeptList } from '@/api/dept'

const { Title } = Typography

export function DevicePage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()
  const [keyword, setKeyword] = useState('')

  const { data: devices, isLoading } = useQuery({
    queryKey: ['devices', keyword],
    queryFn: () => getDeviceList({ pageNum: 1, pageSize: 100, keyword })
  })

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => getCategoryList({ pageNum: 1, pageSize: 100 }) })
  const { data: brands } = useQuery({ queryKey: ['brands'], queryFn: () => getBrandList({ pageNum: 1, pageSize: 100 }) })
  const { data: depts } = useQuery({ queryKey: ['depts'], queryFn: () => getDeptList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createDevice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateDevice(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] })
      setModalVisible(false)
      setEditingId(null)
      form.resetFields()
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteDevice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] })
    }
  })

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: any) => {
    setEditingId(record.id)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id)
  }

  const handleSubmit = async () => {
    const values = await form.validate()
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const handleExport = () => {
    const data = devices?.list?.map((item: any) => ({
      '设备编号': item.deviceNo,
      '设备名称': item.name,
      '型号': item.modelName,
      '品牌': item.brandName,
      '分类': item.categoryName,
      '所属部门': item.deptName,
      '状态': item.assetStatus,
      '购买日期': item.purchaseDate,
      '价格': item.price
    })) || []

    const ws = xlsx.utils.json_to_sheet(data)
    const wb = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(wb, ws, '设备列表')
    xlsx.writeFile(wb, '设备列表.xlsx')
  }

  const columns = [
    { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo' },
    { title: '设备名称', dataIndex: 'name', key: 'name' },
    { title: '型号', dataIndex: 'modelName', key: 'modelName' },
    { title: '品牌', dataIndex: 'brandName', key: 'brandName' },
    { title: '分类', dataIndex: 'categoryName', key: 'categoryName' },
    { title: '所属部门', dataIndex: 'deptName', key: 'deptName' },
    {
      title: '状态',
      dataIndex: 'assetStatus',
      key: 'assetStatus',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'IN_USE': 'green',
          'IDLE': 'blue',
          'REPAIRING': 'orange',
          'SCRAPPED': 'gray'
        }
        return <Tag color={colorMap[status]}>{status}</Tag>
      }
    },
    { title: '购买日期', dataIndex: 'purchaseDate', key: 'purchaseDate' },
    { title: '价格', dataIndex: 'price', key: 'price' },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button size="small" onClick={() => handleEdit(record)}><Edit /></Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" type="outline" status="danger"><Delete /></Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title heading={4}>设备管理</Title>
        <Space>
          <Input
            prefix={<Search />}
            placeholder="搜索设备"
            value={keyword}
            onChange={setKeyword}
            style={{ width: 200 }}
          />
          <Button onClick={handleExport}>导出Excel</Button>
          <Button type="primary" onClick={handleAdd}><Plus />新增</Button>
        </Space>
      </div>

      <Table
        loading={isLoading}
        columns={columns}
        data={devices?.list || []}
        rowKey="id"
        pagination={{
          total: devices?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title={editingId ? '编辑设备' : '新增设备'}
        visible={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          setEditingId(null)
          form.resetFields()
        }}
        okText="保存"
      >
        <Form form={form}>
          <Form.Item field="name" label="设备名称" rules={[{ required: true }]}>
            <Input placeholder="请输入设备名称" />
          </Form.Item>
          <Form.Item field="deviceNo" label="设备编号" rules={[{ required: true }]}>
            <Input placeholder="请输入设备编号" />
          </Form.Item>
          <Form.Item field="modelId" label="型号" rules={[{ required: true }]}>
            <Select placeholder="请选择型号">
              {categories?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="brandId" label="品牌" rules={[{ required: true }]}>
            <Select placeholder="请选择品牌">
              {brands?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="categoryId" label="分类" rules={[{ required: true }]}>
            <Select placeholder="请选择分类">
              {categories?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="deptId" label="所属部门">
            <Select placeholder="请选择部门">
              {depts?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item field="purchaseDate" label="购买日期" rules={[{ required: true }]}>
            <DatePicker placeholder="请选择购买日期" />
          </Form.Item>
          <Form.Item field="price" label="价格" rules={[{ required: true }]}>
            <Input type="number" placeholder="请输入价格" />
          </Form.Item>
          <Form.Item field="location" label="存放位置">
            <Input placeholder="请输入存放位置" />
          </Form.Item>
          <Form.Item field="remark" label="备注">
            <Input.TextArea placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}