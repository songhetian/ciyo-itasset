import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockModelAccessories = [
    { id: 1, modelId: 1, accessoryId: 1, quantity: 1, deleted: false },
    { id: 2, modelId: 1, accessoryId: 2, quantity: 2, deleted: false },
    { id: 3, modelId: 2, accessoryId: 1, quantity: 1, deleted: false }
  ]

  return {
    ModelAccessoryRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = mockModelAccessories.filter(c => !c.deleted)
        if (params.modelId !== undefined) {
          filtered = filtered.filter(c => c.modelId === params.modelId)
        }
        if (params.accessoryId !== undefined) {
          filtered = filtered.filter(c => c.accessoryId === params.accessoryId)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total, pageNum, pageSize }
      }),
      findById: vi.fn(async (id: number) => mockModelAccessories.find(c => c.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockModelAccessories.length + 1, quantity: 1, ...data })),
      update: vi.fn(async (id: number, data: any) => {
        const item = mockModelAccessories.find(c => c.id === id)
        return item ? { ...item, ...data } : null
      }),
      remove: vi.fn(async (id: number) => {
        const item = mockModelAccessories.find(c => c.id === id)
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

describe('ModelAccessories Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    token = await app.jwt.sign({ userId: 1, username: 'admin' })
  })

  it('GET /model-accessories - should return paginated list', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/model-accessories',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data).toHaveProperty('list')
    expect(body.data).toHaveProperty('total')
  })

  it('GET /model-accessories/:id - should return model-accessory by id', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/model-accessories/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.id).toBe(1)
  })

  it('GET /model-accessories/:id - should return 404 for non-existent', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/model-accessories/999',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(404)
  })

  it('POST /model-accessories - should create model-accessory', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/model-accessories',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelId: 1, accessoryId: 1, quantity: 1 })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data).toHaveProperty('id')
    expect(body.data.modelId).toBe(1)
    expect(body.data.accessoryId).toBe(1)
  })

  it('POST /model-accessories - should return 400 for missing fields', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/model-accessories',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelId: 1 })
    })

    expect(response.statusCode).toBe(400)
  })

  it('PUT /model-accessories/:id - should update model-accessory', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/model-accessories/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: 5 })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('PUT /model-accessories/:id - should return 404 for non-existent', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/model-accessories/999',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: 5 })
    })

    expect(response.statusCode).toBe(404)
  })

  it('DELETE /model-accessories/:id - should delete model-accessory', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/model-accessories/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('DELETE /model-accessories/:id - should return 404 for non-existent', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/model-accessories/999',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(404)
  })

  it('GET /model-accessories - should filter by modelId', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/model-accessories?modelId=1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data).toHaveProperty('list')
  })

  it('GET /model-accessories - should return 401 without token', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/model-accessories'
    })

    expect(response.statusCode).toBe(401)
  })
})