import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockPosts = [
    { id: 1, postCode: 'ceo', postName: '首席执行官', postSort: 1, level: 1, leaderPost: 1, status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '最高管理者' },
    { id: 2, postCode: 'cto', postName: '首席技术官', postSort: 2, level: 1, leaderPost: 1, status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '技术负责人' },
    { id: 3, postCode: 'dev', postName: '开发工程师', postSort: 3, level: 3, leaderPost: 0, status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '普通开发岗位' },
    { id: 4, postCode: 'test', postName: '测试工程师', postSort: 4, level: 3, leaderPost: 0, status: '1', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '已停用' }
  ]

  return {
    PostRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockPosts]
        if (params.postName) {
          filtered = filtered.filter(p => p.postName.includes(params.postName))
        }
        if (params.postCode) {
          filtered = filtered.filter(p => p.postCode.includes(params.postCode))
        }
        if (params.status) {
          filtered = filtered.filter(p => p.status === params.status)
        }
        filtered.sort((a, b) => a.postSort - b.postSort)
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockPosts.find(p => p.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockPosts.length + 1, ...data, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const post = mockPosts.find(p => p.id === id)
        return post ? { ...post, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockPosts.findIndex(p => p.id === id)
        if (index > -1) {
          mockPosts.splice(index, 1)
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

vi.mock('../../lib/code-generator.js', () => ({
  generateCode: vi.fn(async (entityType: string, prefix: string) => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    return `${prefix}-${dateStr}-0001`
  })
}))

describe('岗位管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取岗位列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/posts',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按名称搜索岗位', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/posts?postName=技术',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].postName).toBe('首席技术官')
  })

  it('按编码搜索岗位', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/posts?postCode=ceo',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].postCode).toBe('ceo')
  })

  it('按状态筛选岗位', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/posts?status=1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].status).toBe('1')
  })

  it('获取岗位详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/posts/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.postName).toBe('首席执行官')
  })

  it('创建岗位(指定编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/posts',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ postCode: 'pm', postName: '产品经理', postSort: 5, level: 2, leaderPost: 0, status: '0', remark: '产品管理岗位' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.postName).toBe('产品经理')
    expect(body.data.postCode).toBe('pm')
  })

  it('创建岗位(自动生成编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/posts',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ postName: '自动编码岗位', postSort: 6, level: 2, leaderPost: 0, status: '0' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.postName).toBe('自动编码岗位')
    expect(body.data.postCode).toMatch(/^POST-\d{8}-\d{4}$/)
  })

  it('更新岗位', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/posts/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ postName: '首席执行官(CEO)' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除岗位', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/posts/2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
