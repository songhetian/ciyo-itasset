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
import { getUserList, createUser, updateUser, deleteUser } from '@/api/user'
import { getDeptList } from '@/api/dept'

const { Title } = Typography

export function UserPage() {
  const queryClient = useQueryClient()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()
  const [keyword, setKeyword] = useState('')

  const { data: users, isLoading } = useQuery({
    queryKey: ['users', keyword],
    queryFn: () => getUserList({ pageNum: 1, pageSize: 100, keyword })
  })

  const { data: depts } = useQuery({ queryKey: ['depts'], queryFn: () => getDeptList({ pageNum: 1, pageSize: 100 }) })

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalVisible(false)
      form.resetFields()
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalVisible(false)
      setEditingId(null)
      form.resetFields()
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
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
    { title: '用户名', dataIndex: 'userName', key: 'userName' },
    { title: '昵称', dataIndex: 'nickName', key: 'nickName' },
    { title: '部门', dataIndex: 'deptName', key: 'deptName' },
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
        <Title heading={4}>用户管理</Title>
        <Space>
          <Input
            prefix={<Search />}
            placeholder="搜索用户"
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
        data={users?.list || []}
        rowKey="id"
        pagination={{
          total: users?.total || 0,
          pageSize: 10
        }}
      />

      <Modal
        title={editingId ? '编辑用户' : '新增用户'}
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
          <Form.Item field="userName" label="用户名" rules={[{ required: true }]}>
            <Input placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item field="nickName" label="昵称" rules={[{ required: true }]}>
            <Input placeholder="请输入昵称" />
          </Form.Item>
          {!editingId && (
            <Form.Item field="password" label="密码" rules={[{ required: true }]}>
              <Input type="password" placeholder="请输入密码" />
            </Form.Item>
          )}
          <Form.Item field="deptId" label="部门">
            <Select placeholder="请选择部门">
              {depts?.list?.map((item: any) => (
                <Select.Option key={item.id} value={item.id}>{item.name}</Select.Option>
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