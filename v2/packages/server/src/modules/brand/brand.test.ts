import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import brandRoutes from './routes.js'

const mockBrands = [
  { id: 1, name: 'Intel', status: '0', remark: '英特尔', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
  { id: 2, name: '金士顿', status: '0', remark: 'Kingston', createdAt: '2024-01-02T00:00:00.000Z', updatedAt: '2024-01-02T00:00:00.000Z' },
  { id: 3, name: '三星', status: '0', remark: 'Samsung', createdAt: '2024-01-03T00:00:00.000Z', updatedAt: '2024-01-03T00:00:00.000Z' },
  { id: 4, name: '戴尔', status: '1', remark: 'Dell', createdAt: '2024-01-04T00:00:00.000Z', updatedAt: '2024-01-04T00:00:00.000Z' },
  { id: 5, name: '惠普', status: '0', remark: 'HP', createdAt: '2024-01-05T00:00:00.000Z', updatedAt: '2024-01-05T00:00:00.000Z' }
]

vi.mock('./repository.js', () => ({
  BrandRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockBrands]
      if (params.keyword) {
        filtered = filtered.filter(b => b.name.includes(params.keyword))
      }
      if (params.status !== undefined && params.status !== null && params.status !== '') {
        filtered = filtered.filter(b => b.status === params.status)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockBrands.find(b => b.id === id) || null),
    findByName: vi.fn(async (name: string) => mockBrands.find(b => b.name === name) || null),
    create: vi.fn(async (data: any) => ({ id: mockBrands.length + 1, ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })),
    update: vi.fn(async (id: number, data: any) => {
      const b = mockBrands.find(b => b.id === id)
      return b ? { ...b, ...data } : null
    }),
    remove: vi.fn(async (id: number) => mockBrands.find(b => b.id === id) ? true : false)
  }))
}))

describe('Brand Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()

    app.post('/test-login', async (req, reply) => {
      const t = await app.jwt.sign({ userId: 1, username: 'admin', roles: ['admin'] })
      return { token: t }
    })

    await app.register(brandRoutes, { prefix: '/api/brands' })

    const loginRes = await app.inject({
      method: 'POST',
      url: '/test-login'
    })
    token = JSON.parse(loginRes.body).token
  })

  describe('GET /api/brands (list)', () => {
    it('should return paginated brand list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/brands?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body).toHaveProperty('list')
      expect(body.total).toBe(5)
      expect(body.list.length).toBe(2)
    })

    it('should filter by keyword', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/brands?keyword=星',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.total).toBe(1)
      expect(body.list[0].name).toBe('三星')
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/brands?status=1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.total).toBe(1)
      expect(body.list[0].name).toBe('戴尔')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/brands'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /api/brands/:id (detail)', () => {
    it('should return brand detail', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/brands/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.id).toBe(1)
      expect(body.name).toBe('Intel')
      expect(body.remark).toContain('英特尔')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/brands/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/brands/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/brands (create)', () => {
    it('should create a new brand', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/brands',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '联想',
          status: '0',
          remark: 'Lenovo'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.name).toBe('联想')
      expect(body.remark).toBe('Lenovo')
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/brands',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: 'a'
        }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/brands',
        payload: {
          name: '测试品牌'
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/brands/:id (update)', () => {
    it('should update brand info', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/brands/1',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '英特尔 Intel',
          status: '0'
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.name).toBe('英特尔 Intel')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/brands/999',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '不存在的品牌'
        }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/brands/1',
        payload: {
          name: '测试'
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/brands/:id (delete)', () => {
    it('should delete brand successfully', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/brands/5',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.success).toBe(true)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/brands/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/brands/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })
})
