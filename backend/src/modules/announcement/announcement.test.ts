import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockAnnouncements = [
    { id: 1, title: '系统升级通知', content: '系统将于本周末进行升级维护', startTime: null, endTime: null, sender: 'admin', priority: 'H', msgCategory: '1', msgType: '1', sendStatus: '1', sendTime: new Date(), cancelTime: null, delFlag: '0', userIds: null, busType: null, busId: null, openType: 'default', openPage: null, msgAbstract: '系统升级通知摘要', createBy: 1, createTime: new Date(), updateBy: null, updateTime: null },
    { id: 2, title: '新功能上线公告', content: '新增资产管理功能', startTime: null, endTime: null, sender: 'admin', priority: 'M', msgCategory: '2', msgType: '1', sendStatus: '0', sendTime: null, cancelTime: null, delFlag: '0', userIds: null, busType: null, busId: null, openType: 'default', openPage: null, msgAbstract: '新功能上线公告摘要', createBy: 1, createTime: new Date(), updateBy: null, updateTime: null },
    { id: 3, title: '安全警告', content: '请及时修改密码', startTime: null, endTime: null, sender: 'security', priority: 'H', msgCategory: '1', msgType: '2', sendStatus: '1', sendTime: new Date(), cancelTime: null, delFlag: '0', userIds: null, busType: null, busId: null, openType: 'default', openPage: null, msgAbstract: '安全警告摘要', createBy: 1, createTime: new Date(), updateBy: null, updateTime: null }
  ]

  return {
    AnnouncementRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = mockAnnouncements.filter(a => a.delFlag === '0')
        if (params.title) {
          const kw = params.title.toLowerCase()
          filtered = filtered.filter(a => a.title.toLowerCase().includes(kw))
        }
        if (params.sendStatus !== undefined && params.sendStatus !== '') {
          filtered = filtered.filter(a => a.sendStatus === params.sendStatus)
        }
        if (params.msgCategory !== undefined && params.msgCategory !== '') {
          filtered = filtered.filter(a => a.msgCategory === params.msgCategory)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total, pageNum, pageSize }
      }),
      findById: vi.fn(async (id: number) => mockAnnouncements.find(a => a.id === id && a.delFlag === '0') || null),
      create: vi.fn(async (data: any) => ({ id: mockAnnouncements.length + 1, ...data, delFlag: '0', createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const announcement = mockAnnouncements.find(a => a.id === id)
        return announcement ? { ...announcement, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const announcement = mockAnnouncements.find(a => a.id === id)
        if (announcement) { announcement.delFlag = '2'; return true }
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

describe('通知公告管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取通知公告列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/announcements',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按标题搜索通知公告', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/announcements?title=升级',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].title).toBe('系统升级通知')
  })

  it('按发送状态筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/announcements?sendStatus=0',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].sendStatus).toBe('0')
  })

  it('按消息分类筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/announcements?msgCategory=2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].msgCategory).toBe('2')
  })

  it('获取通知公告详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/announcements/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.title).toBe('系统升级通知')
  })

  it('创建通知公告', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/announcements',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '测试通知', content: '测试内容', priority: 'M', sendStatus: '0' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.title).toBe('测试通知')
  })

  it('更新通知公告', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/announcements/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '系统升级通知（更新）' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除通知公告', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/announcements/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
