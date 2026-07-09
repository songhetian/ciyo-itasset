import { useState } from 'react'
import { Table, Input, Button, Space, Card } from '@arco-design/web-react'
import { useQuery } from '@tanstack/react-query'
import request from '@/api/request'

export default function RoleList() {
  const [pageNum, setPageNum] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['roles', pageNum, pageSize, keyword],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('pageNum', String(pageNum))
      params.append('pageSize', String(pageSize))
      if (keyword) params.append('keyword', keyword)
      return request.get(`/roles?${params.toString()}`)
    }
  })

  return (
    <Card bordered={false} title="角色管理">
      <Space style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="搜索角色名/编码"
          style={{ width: 240 }}
          onSearch={(val) => { setKeyword(val); setPageNum(1) }}
        />
        <Button type="primary">新增角色</Button>
      </Space>
      <Table
        loading={isLoading}
        data={data?.list || []}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: '角色名称', dataIndex: 'roleName' },
          { title: '角色编码', dataIndex: 'roleCode' },
          { title: '状态', dataIndex: 'status', render: (v) => v === '0' ? '启用' : '禁用' },
          { title: '备注', dataIndex: 'remark' },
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
