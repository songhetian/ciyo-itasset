import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockCategories = [
    { id: 1, name: '配件分类', code: 'ACC', parentId: null, categoryType: 'ACCESSORY', deleted: false },
    { id: 2, name: '硬件', code: 'HARDWARE', parentId: 1, categoryType: 'ACCESSORY', deleted: false },
    { id: 3, name: '软件', code: 'SOFTWARE', parentId: 1, categoryType: 'ACCESSORY', deleted: false },
    { id: 4, name: '耗材', code: 'CONSUMABLE', parentId: 1, categoryType: 'ACCESSORY', deleted: false }
  ]

  return {
    CategoryRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = mockCategories.filter(c => !c.deleted)
        if (params.keyword) {
          const kw = params.keyword.toLowerCase()
          filtered = filtered.filter(c => c.name.toLowerCase().includes(kw) || c.code.toLowerCase().includes(kw))
        }
        if (params.categoryType) {
          filtered = filtered.filter(c => c.categoryType === params.categoryType)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findTree: vi.fn(async (categoryType?: string) => {
        let filtered = mockCategories.filter(c => !c.deleted)
        if (categoryType) {
          filtered = filtered.filter(c => c.categoryType === categoryType)
        }
        return filtered
      }),
      findById: vi.fn(async (id: number) => mockCategories.find(c => c.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockCategories.length + 1, ...data })),
      update: vi.fn(async (id: number, data: any) => {
        const cat = mockCategories.find(c => c.id === id)
        return cat ? { ...cat, ...data } : null
      }),
      remove: vi.fn(async (id: number) => {
        const cat = mockCategories.find(c => c.id === id)
        if (cat) { cat.deleted = true; return true }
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


describe('分类管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取分类列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/categories',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('获取分类树形结构', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/categories/tree',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(Array.isArray(body.data)).toBe(true)
  })

  it('创建分类', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/categories',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '测试分类', code: 'TEST', categoryType: 'ACCESSORY', parentId: 1 })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.name).toBe('测试分类')
  })

  it('创建分类时自动生成编码', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/categories',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '自动编码分类', categoryType: 'ACCESSORY', parentId: 1 })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.name).toBe('自动编码分类')
    expect(body.data.code).toBeTruthy()
    expect(body.data.code).toMatch(/^CAT-\d{8}-\d{4}$/)
  })

  it('更新分类', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/categories/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '更新后分类' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除分类', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/categories/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
