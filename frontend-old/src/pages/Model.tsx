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
  Popconfirm
} from '@arco-design/web-react'
import { Plus, Edit, Delete, Search } from '@arco-design/web-react/icon'
import { getModelList, createModel, updateModel, deleteModel } from '@/api/model'
import { getBrandList } from '@/api/brand'
import { getCategoryList } from '@/api/category'

const { Title } = Typography

export function ModelPage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()
  const [keyword, setKeyword] = useState('')

  const { data: models, isLoading } = useQuery({
    queryKey: ['models', keyword],
    queryFn: () => getModelList({ pageNum: 1, pageSize: 100, keyword })
  })

  const { data: brands } = useQuery({ queryKey: ['brands'], queryFn: () => getBrandList({ pageNum: 1, pageSize: 100 }) })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => getCategoryList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createModel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['models'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateModel(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['models'] })
      setModalVisible(false)
      setEditingId(null)
      form.resetFields()
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteModel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['models'] })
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
    { title: '型号名称', dataIndex: 'name', key: 'name' },
    { title: '品牌', dataIndex: 'brandName', key: 'brandName' },
    { title: '分类', dataIndex: 'categoryName', key: 'categoryName' },
    { title: '规格', dataIndex: 'specs', key: 'specs' },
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
        <Title heading={4}>型号管理</Title>
        <Space>
          <Input
            prefix={<Search />}
            placeholder="搜索型号"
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
        data={models?.list || []}
        rowKey="id"
        pagination={{
          total: models?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title={editingId ? '编辑型号' : '新增型号'}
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
          <Form.Item field="name" label="型号名称" rules={[{ required: true }]}>
            <Input placeholder="请输入型号名称" />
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
          <Form.Item field="specs" label="规格">
            <Input placeholder="请输入规格" />
          </Form.Item>
          <Form.Item field="remark" label="备注">
            <Input.TextArea placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}