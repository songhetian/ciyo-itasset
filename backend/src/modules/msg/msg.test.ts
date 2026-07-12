import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockMsgs = [
    { id: 1, msgId: 'MSG001', title: '设备故障通知', content: '您的设备发生故障', msgParams: '{"deviceName":"测试设备"}', receiver: 'test@example.com', result: null, sendNum: 1, type: '2', sendStatus: '1', sendTime: new Date(), remark: null, createTime: new Date(), createBy: 1 },
    { id: 2, msgId: 'MSG002', title: '维修完成通知', content: '您的设备维修已完成', msgParams: null, receiver: '13800138000', result: '发送成功', sendNum: 1, type: '1', sendStatus: '1', sendTime: new Date(), remark: null, createTime: new Date(), createBy: 1 },
    { id: 3, msgId: 'MSG003', title: '审批通知', content: '您有一条待审批申请', msgParams: null, receiver: 'user@example.com', result: null, sendNum: 0, type: '3', sendStatus: '0', sendTime: null, remark: '待发送', createTime: new Date(), createBy: 1 }
  ]

  return {
    MsgRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockMsgs]
        if (params.keyword) {
          const kw = params.keyword.toLowerCase()
          filtered = filtered.filter(m =>
            (m.title && m.title.toLowerCase().includes(kw)) ||
            (m.content && m.content.toLowerCase().includes(kw)) ||
            (m.receiver && m.receiver.toLowerCase().includes(kw))
          )
        }
        if (params.type) {
          filtered = filtered.filter(m => m.type === params.type)
        }
        if (params.sendStatus) {
          filtered = filtered.filter(m => m.sendStatus === params.sendStatus)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockMsgs.find(m => m.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockMsgs.length + 1, ...data, createTime: new Date() })),
      update: vi.fn(async (id: number, data: any) => {
        const item = mockMsgs.find(m => m.id === id)
        return item ? { ...item, ...data } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockMsgs.findIndex(m => m.id === id)
        if (index > -1) {
          mockMsgs.splice(index, 1)
          return true
        }
        return false
      })
    }))
  }
})

vi.mock('../auth/service.js', () => ({
  AuthService: vi.fn().mockImplementation(() => ({
    getMe: vi.fn(async () => null)
  }))
}))

describe('消息管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取消息列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msgs',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('搜索消息', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msgs?keyword=故障',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].title).toBe('设备故障通知')
  })

  it('按消息类型筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msgs?type=2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
  })

  it('按发送状态筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msgs?sendStatus=0',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
  })

  it('获取消息详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msgs/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.title).toBe('设备故障通知')
  })

  it('创建消息', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/msgs',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '新消息', content: '消息内容', type: '1', receiver: '13900139000' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.title).toBe('新消息')
  })

  it('更新消息', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/msgs/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '更新后的标题' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除消息', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/msgs/2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
