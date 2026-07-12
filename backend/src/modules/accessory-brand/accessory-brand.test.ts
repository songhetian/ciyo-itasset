import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockAccessoryBrands = [
    { id: 1, accessoryId: 1, brandId: 1, deleted: false },
    { id: 2, accessoryId: 1, brandId: 2, deleted: false },
    { id: 3, accessoryId: 2, brandId: 1, deleted: false }
  ]

  return {
    AccessoryBrandRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = mockAccessoryBrands.filter(c => !c.deleted)
        if (params.accessoryId !== undefined) {
          filtered = filtered.filter(c => c.accessoryId === params.accessoryId)
        }
        if (params.brandId !== undefined) {
          filtered = filtered.filter(c => c.brandId === params.brandId)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total, pageNum, pageSize }
      }),
      findById: vi.fn(async (id: number) => mockAccessoryBrands.find(c => c.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockAccessoryBrands.length + 1, ...data })),
      remove: vi.fn(async (id: number) => {
        const item = mockAccessoryBrands.find(c => c.id === id)
        if (item) { item.deleted = true; return true }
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

describe('AccessoryBrands Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    token = await app.jwt.sign({ userId: 1, username: 'admin' })
  })

  it('GET /accessory-brands - should return paginated list', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/accessory-brands',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data).toHaveProperty('list')
    expect(body.data).toHaveProperty('total')
  })

  it('GET /accessory-brands/:id - should return accessory-brand by id', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/accessory-brands/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.id).toBe(1)
  })

  it('GET /accessory-brands/:id - should return 404 for non-existent', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/accessory-brands/999',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(404)
  })

  it('POST /accessory-brands - should create accessory-brand', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/accessory-brands',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessoryId: 1, brandId: 1 })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data).toHaveProperty('id')
    expect(body.data.accessoryId).toBe(1)
    expect(body.data.brandId).toBe(1)
  })

  it('POST /accessory-brands - should return 400 for missing fields', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/accessory-brands',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessoryId: 1 })
    })

    expect(response.statusCode).toBe(400)
  })

  it('DELETE /accessory-brands/:id - should delete accessory-brand', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/accessory-brands/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('DELETE /accessory-brands/:id - should return 404 for non-existent', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/accessory-brands/999',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(404)
  })

  it('GET /accessory-brands - should filter by accessoryId', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/accessory-brands?accessoryId=1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data).toHaveProperty('list')
  })

  it('GET /accessory-brands - should filter by brandId', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/accessory-brands?brandId=1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data).toHaveProperty('list')
  })

  it('GET /accessory-brands - should return 401 without token', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/accessory-brands'
    })

    expect(response.statusCode).toBe(401)
  })
})