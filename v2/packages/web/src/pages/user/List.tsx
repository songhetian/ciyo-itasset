import { useState } from 'react'
import { Table, Input, Select, Button, Space, Card } from '@arco-design/web-react'
import { useQuery } from '@tanstack/react-query'
import request from '@/api/request'

export default function UserList() {
  const [pageNum, setPageNum] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>('')

  const { data, isLoading } = useQuery({
    queryKey: ['users', pageNum, pageSize, keyword, status],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('pageNum', String(pageNum))
      params.append('pageSize', String(pageSize))
      if (keyword) params.append('keyword', keyword)
      if (status) params.append('status', status)
      return request.get(`/users?${params.toString()}`)
    }
  })

  return (
    <Card bordered={false} title="用户管理">
      <Space style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="搜索用户名/昵称"
          style={{ width: 240 }}
          onSearch={(val) => { setKeyword(val); setPageNum(1) }}
        />
        <Select
          placeholder="状态"
          style={{ width: 120 }}
          allowClear
          onChange={(val) => { setStatus(val || ''); setPageNum(1) }}
        >
          <Select.Option value="0">启用</Select.Option>
          <Select.Option value="1">禁用</Select.Option>
        </Select>
        <Button type="primary">新增用户</Button>
      </Space>
      <Table
        loading={isLoading}
        data={data?.list || []}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: '用户名', dataIndex: 'userName' },
          { title: '昵称', dataIndex: 'nickName' },
          { title: '邮箱', dataIndex: 'email' },
          { title: '手机号', dataIndex: 'phone' },
          { title: '状态', dataIndex: 'status', render: (v) => v === '0' ? '启用' : '禁用' },
          { title: '操作', width: 160, render: () => <Space><Button size="mini">编辑</Button><Button size="mini" type="primary" status="danger">删除</Button></Space> }
        ]}
        pagination={{
          total: data?.total || 0,
          current: pageNum,
          pageSize,
          onChange: (page, size) => { setPageNum(page); setPageSize(size) }
        }}
      />
    </Card>
  )
}
