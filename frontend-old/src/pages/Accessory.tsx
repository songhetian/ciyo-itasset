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
import { Plus, Edit, Delete, Search } from '@arco-design/web-react/es/icon'
import * as xlsx from 'xlsx'
import { getAccessoryList, createAccessory, updateAccessory, deleteAccessory } from '@/api/accessory'
import { getCategoryList } from '@/api/category'
import { getBrandList } from '@/api/brand'

const { Title } = Typography

export function AccessoryPage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()
  const [keyword, setKeyword] = useState('')

  const { data: accessories, isLoading } = useQuery({
    queryKey: ['accessories', keyword],
    queryFn: () => getAccessoryList({ pageNum: 1, pageSize: 100, keyword })
  })

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => getCategoryList({ pageNum: 1, pageSize: 100 }) })
  const { data: brands } = useQuery({ queryKey: ['brands'], queryFn: () => getBrandList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createAccessory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accessories'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateAccessory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accessories'] })
      setModalVisible(false)
      setEditingId(null)
      form.resetFields()
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAccessory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accessories'] })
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
    const data = accessories?.list?.map((item: any) => ({
      '配件名称': item.name,
      '分类': item.categoryName,
      '品牌': item.brandName,
      '规格': item.specifications,
      '单位': item.unit,
      '库存数量': item.quantity,
      '预警数量': item.alertQuantity
    })) || []

    const ws = xlsx.utils.json_to_sheet(data)
    const wb = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(wb, ws, '配件列表')
    xlsx.writeFile(wb, '配件列表.xlsx')
  }

  const columns = [
    { title: '配件名称', dataIndex: 'name', key: 'name' },
    { title: '分类', dataIndex: 'categoryName', key: 'categoryName' },
    { title: '品牌', dataIndex: 'brandName', key: 'brandName' },
    { title: '规格', dataIndex: 'specifications', key: 'specifications' },
    { title: '单位', dataIndex: 'unit', key: 'unit' },
    {
      title: '库存数量',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (quantity: number, record: any) => (
        <Tag color={quantity <= record.alertQuantity ? 'red' : 'green'}>{quantity}</Tag>
      )
    },
    { title: '预警数量', dataIndex: 'alertQuantity', key: 'alertQuantity' },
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
        <Title heading={4}>配件管理</Title>
        <Space>
          <Input
            prefix={<Search />}
            placeholder="搜索配件"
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
        data={accessories?.list || []}
        rowKey="id"
        pagination={{
          total: accessories?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title={editingId ? '编辑配件' : '新增配件'}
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
          <Form.Item field="name" label="配件名称" rules={[{ required: true }]}>
            <Input placeholder="请输入配件名称" />
          </Form.Item>
          <Form.Item field="categoryId" label="分类" rules={[{ required: true }]}>
            <Select placeholder="请选择分类">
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
          <Form.Item field="specifications" label="规格">
            <Input placeholder="请输入规格" />
          </Form.Item>
          <Form.Item field="unit" label="单位">
            <Input placeholder="请输入单位" />
          </Form.Item>
          <Form.Item field="quantity" label="库存数量" rules={[{ required: true }]}>
            <Input type="number" placeholder="请输入库存数量" />
          </Form.Item>
          <Form.Item field="alertQuantity" label="预警数量" rules={[{ required: true }]}>
            <Input type="number" placeholder="请输入预警数量" />
          </Form.Item>
          <Form.Item field="remark" label="备注">
            <Input.TextArea placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}