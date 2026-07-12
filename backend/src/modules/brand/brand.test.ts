import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockBrands = [
    { id: 1, name: '华为', description: '华为技术有限公司', deleted: false, createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 2, name: '苹果', description: 'Apple Inc.', deleted: false, createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 3, name: '联想', description: '联想集团', deleted: false, createTime: new Date(), updateTime: null, createBy: 1, updateBy: null }
  ]

  return {
    BrandRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = mockBrands.filter(b => !b.deleted)
        if (params.keyword) {
          const kw = params.keyword.toLowerCase()
          filtered = filtered.filter(b => b.name.toLowerCase().includes(kw))
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockBrands.find(b => b.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockBrands.length + 1, ...data, deleted: false, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const brand = mockBrands.find(b => b.id === id)
        return brand ? { ...brand, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const brand = mockBrands.find(b => b.id === id)
        if (brand) { brand.deleted = true; return true }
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

describe('品牌管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取品牌列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/brands',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('搜索品牌', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/brands?keyword=华',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].name).toBe('华为')
  })

  it('获取品牌详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/brands/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.name).toBe('华为')
  })

  it('创建品牌', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/brands',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '小米', description: '小米科技' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.name).toBe('小米')
  })

  it('更新品牌', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/brands/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '华为技术' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除品牌', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/brands/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})