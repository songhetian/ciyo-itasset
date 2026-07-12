import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Typography,
  Popconfirm
} from '@arco-design/web-react'
import { Plus, Edit, Delete, Search } from '@arco-design/web-react/icon'
import { getBrandList, createBrand, updateBrand, deleteBrand } from '@/api/brand'

const { Title } = Typography

export function BrandPage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()
  const [keyword, setKeyword] = useState('')

  const { data: brands, isLoading } = useQuery({
    queryKey: ['brands', keyword],
    queryFn: () => getBrandList({ pageNum: 1, pageSize: 100, keyword })
  })

  const createMutation = useMutation({
    mutationFn: createBrand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateBrand(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] })
      setModalVisible(false)
      setEditingId(null)
      form.resetFields()
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteBrand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brands'] })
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

  const columns = [
    { title: '品牌名称', dataIndex: 'name', key: 'name' },
    { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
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
        <Title heading={4}>品牌管理</Title>
        <Space>
          <Input
            prefix={<Search />}
            placeholder="搜索品牌"
            value={keyword}
            onChange={setKeyword}
            style={{ width: 200 }}
          />
          <Button type="primary" onClick={handleAdd}><Plus />新增</Button>
        </Space>
      </div>

      <Table
        loading={isLoading}
        columns={columns}
        data={brands?.list || []}
        rowKey="id"
        pagination={{
          total: brands?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title={editingId ? '编辑品牌' : '新增品牌'}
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
          <Form.Item field="name" label="品牌名称" rules={[{ required: true }]}>
            <Input placeholder="请输入品牌名称" />
          </Form.Item>
          <Form.Item field="remark" label="备注">
            <Input.TextArea placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}