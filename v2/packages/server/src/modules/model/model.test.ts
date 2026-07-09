import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import modelRoutes from './routes.js'

const mockAccessories = [
  { id: 1, name: 'Intel i7-12700K', assetNumber: 'ACC-CPU-001', categoryId: 1, specifications: '12核20线程 3.6GHz', quantity: 50, minQuantity: 10, status: '0', brands: [{ id: 1, name: 'Intel' }] },
  { id: 2, name: '金士顿 16G DDR4 3200', assetNumber: 'ACC-MEM-001', categoryId: 3, specifications: 'DDR4 3200MHz 16GB', quantity: 100, minQuantity: 20, status: '0', brands: [{ id: 2, name: '金士顿' }] },
  { id: 3, name: '三星 980 Pro 500G', assetNumber: 'ACC-SSD-001', categoryId: 1, specifications: 'NVMe M.2 500GB', quantity: 5, minQuantity: 10, status: '0', brands: [{ id: 3, name: '三星' }] }
]

const mockModels = [
  {
    id: 1,
    name: '办公电脑标准版',
    modelNumber: 'MODEL-OFFICE-001',
    categoryId: 10,
    status: '0',
    description: '标准办公配置',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    accessories: [
      { accessoryId: 1, quantity: 1, accessory: mockAccessories[0] },
      { accessoryId: 2, quantity: 2, accessory: mockAccessories[1] },
      { accessoryId: 3, quantity: 1, accessory: mockAccessories[2] }
    ]
  },
  {
    id: 2,
    name: '开发电脑高配版',
    modelNumber: 'MODEL-DEV-001',
    categoryId: 10,
    status: '0',
    description: '开发人员高性能配置',
    createdAt: '2024-01-02T00:00:00.000Z',
    updatedAt: '2024-01-02T00:00:00.000Z',
    accessories: [
      { accessoryId: 1, quantity: 1, accessory: mockAccessories[0] },
      { accessoryId: 2, quantity: 4, accessory: mockAccessories[1] }
    ]
  },
  {
    id: 3,
    name: 'HP打印机M403d',
    modelNumber: 'MODEL-PRINTER-001',
    categoryId: 20,
    status: '1',
    description: '黑白激光打印机',
    createdAt: '2024-01-03T00:00:00.000Z',
    updatedAt: '2024-01-03T00:00:00.000Z',
    accessories: []
  }
]

vi.mock('./repository.js', () => ({
  ModelRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockModels]
      if (params.keyword) {
        filtered = filtered.filter(m =>
          m.name.includes(params.keyword) ||
          m.modelNumber.includes(params.keyword)
        )
      }
      if (params.categoryId !== undefined) {
        filtered = filtered.filter(m => m.categoryId === params.categoryId)
      }
      if (params.status !== undefined && params.status !== null && params.status !== '') {
        filtered = filtered.filter(m => m.status === params.status)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockModels.find(m => m.id === id) || null),
    findByModelNumber: vi.fn(async (modelNumber: string) => mockModels.find(m => m.modelNumber === modelNumber) || null),
    create: vi.fn(async (data: any) => {
      const id = mockModels.length + 1
      const accessories = data.accessories?.map((item: any) => ({
        accessoryId: item.accessoryId,
        quantity: item.quantity,
        accessory: mockAccessories.find(a => a.id === item.accessoryId)
      })) || []
      return {
        id,
        ...data,
        accessories,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    }),
    update: vi.fn(async (id: number, data: any) => {
      const m = mockModels.find(m => m.id === id)
      if (!m) return null
      const accessories = data.accessories?.map((item: any) => ({
        accessoryId: item.accessoryId,
        quantity: item.quantity,
        accessory: mockAccessories.find(a => a.id === item.accessoryId)
      })) || m.accessories
      return { ...m, ...data, accessories }
    }),
    remove: vi.fn(async (id: number) => mockModels.find(m => m.id === id) ? true : false),
    findAccessoryById: vi.fn(async (id: number) => {
      const acc = mockAccessories.find(a => a.id === id)
      return acc ? { id: acc.id, name: acc.name } : null
    })
  }))
}))

describe('Model Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()

    app.post('/test-login', async (req, reply) => {
      const t = await app.jwt.sign({ userId: 1, username: 'admin', roles: ['admin'] })
      return { token: t }
    })

    await app.register(modelRoutes, { prefix: '/api/models' })

    const loginRes = await app.inject({
      method: 'POST',
      url: '/test-login'
    })
    token = JSON.parse(loginRes.body).token
  })

  describe('GET /api/models (list)', () => {
    it('should return paginated model list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body).toHaveProperty('list')
      expect(body.total).toBe(3)
      expect(body.list.length).toBe(2)
      expect(body.list[0]).toHaveProperty('name')
      expect(body.list[0]).toHaveProperty('modelNumber')
    })

    it('should filter by keyword (name or modelNumber)', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models?keyword=办公',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.total).toBe(1)
      expect(body.list[0].name).toContain('办公')
    })

    it('should filter by categoryId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models?categoryId=10',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.total).toBe(2)
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models?status=1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.total).toBe(1)
      expect(body.list[0].name).toContain('打印机')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /api/models/:id (detail)', () => {
    it('should return model detail with accessories', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.id).toBe(1)
      expect(body.name).toBe('办公电脑标准版')
      expect(Array.isArray(body.accessories)).toBe(true)
      expect(body.accessories.length).toBe(3)
      expect(body.accessories[0]).toHaveProperty('accessoryId')
      expect(body.accessories[0]).toHaveProperty('quantity')
      expect(body.accessories[0].accessory).toHaveProperty('id')
      expect(body.accessories[0].accessory).toHaveProperty('name')
    })

    it('should return correct quantity for accessories', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      const body = JSON.parse(response.body)
      const memItem = body.accessories.find((a: any) => a.accessory.name.includes('金士顿'))
      expect(memItem.quantity).toBe(2)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/models/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/models (create)', () => {
    it('should create model with custom name', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/models',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '设计师专用配置',
          modelNumber: 'MODEL-DESIGN-001',
          categoryId: 10,
          status: '0',
          description: '设计师高配置',
          accessories: [
            { accessoryId: 1, quantity: 1 },
            { accessoryId: 2, quantity: 4 }
          ]
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.name).toBe('设计师专用配置')
      expect(body.accessories.length).toBe(2)
    })

    it('should auto-generate name when not provided', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/models',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          modelNumber: 'MODEL-AUTO-001',
          categoryId: 10,
          status: '0',
          accessories: [
            { accessoryId: 1, quantity: 1 },
            { accessoryId: 2, quantity: 2 },
            { accessoryId: 3, quantity: 1 }
          ]
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.name).toContain('Intel')
      expect(body.name).toContain('金士顿')
      expect(body.name).toContain('×2')
      expect(body.name).toContain(' + ')
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/models',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: 'a',
          modelNumber: ''
        }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/models',
        payload: {
          name: '测试型号',
          modelNumber: 'TEST-001',
          categoryId: 10
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/models/:id (update)', () => {
    it('should update model info and accessories', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/models/1',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '办公电脑升级版',
          accessories: [
            { accessoryId: 1, quantity: 1 },
            { accessoryId: 2, quantity: 4 }
          ]
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.name).toBe('办公电脑升级版')
      expect(body.accessories.length).toBe(2)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/models/999',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '不存在的型号'
        }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/models/1',
        payload: {
          name: '测试'
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/models/:id (delete)', () => {
    it('should delete model successfully', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/models/3',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.success).toBe(true)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/models/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/models/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })
})
