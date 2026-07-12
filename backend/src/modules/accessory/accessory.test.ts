import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import accessoryRoutes from './routes.js'

const mockCategories = [
  { id: 1, name: 'CPU', code: 'CPU', parentId: 2, type: 'HARDWARE' },
  { id: 2, name: '硬件配件', code: 'HARDWARE', parentId: null, type: 'HARDWARE' },
  { id: 3, name: '内存', code: 'MEMORY', parentId: 2, type: 'HARDWARE' }
]

const mockBrands = [
  { id: 1, name: 'Intel', remark: '英特尔' },
  { id: 2, name: '金士顿', remark: 'Kingston' },
  { id: 3, name: '三星', remark: 'Samsung' }
]

const mockAccessories = [
  { id: 1, name: 'Intel i7-12700K', assetNumber: 'ACC-CPU-001', categoryId: 1, specifications: '12核20线程 3.6GHz', quantity: 50, minQuantity: 10, serialNumber: '', description: '第12代酷睿i7处理器', status: '0', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z', brands: [{ id: 1, name: 'Intel' }] },
  { id: 2, name: '金士顿 16G DDR4 3200', assetNumber: 'ACC-MEM-001', categoryId: 3, specifications: 'DDR4 3200MHz 16GB', quantity: 100, minQuantity: 20, serialNumber: '', description: '金士顿FURY野兽系列', status: '0', createdAt: '2024-01-02T00:00:00.000Z', updatedAt: '2024-01-02T00:00:00.000Z', brands: [{ id: 2, name: '金士顿' }] },
  { id: 3, name: '三星 980 Pro 500G', assetNumber: 'ACC-SSD-001', categoryId: 1, specifications: 'NVMe M.2 500GB', quantity: 5, minQuantity: 10, serialNumber: '', description: 'PCIe 4.0 SSD', status: '0', createdAt: '2024-01-03T00:00:00.000Z', updatedAt: '2024-01-03T00:00:00.000Z', brands: [{ id: 3, name: '三星' }] },
  { id: 4, name: '金士顿 8G DDR4 2666', assetNumber: 'ACC-MEM-002', categoryId: 3, specifications: 'DDR4 2666MHz 8GB', quantity: 200, minQuantity: 50, serialNumber: '', description: '金士顿ValueRAM系列', status: '1', createdAt: '2024-01-04T00:00:00.000Z', updatedAt: '2024-01-04T00:00:00.000Z', brands: [{ id: 2, name: '金士顿' }] },
  { id: 5, name: 'Intel i5-12400F', assetNumber: 'ACC-CPU-002', categoryId: 1, specifications: '6核12线程 2.5GHz', quantity: 30, minQuantity: 5, serialNumber: '', description: '第12代酷睿i5处理器', status: '0', createdAt: '2024-01-05T00:00:00.000Z', updatedAt: '2024-01-05T00:00:00.000Z', brands: [{ id: 1, name: 'Intel' }] }
]

vi.mock('./repository.js', () => ({
  AccessoryRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockAccessories]
      if (params.keyword) {
        filtered = filtered.filter(a =>
          a.name.includes(params.keyword) ||
          a.assetNumber.includes(params.keyword)
        )
      }
      if (params.categoryId) {
        filtered = filtered.filter(a => a.categoryId === params.categoryId)
      }
      if (params.brandId) {
        filtered = filtered.filter(a =>
          a.brands.some((b: any) => b.id === params.brandId)
        )
      }
      if (params.status !== undefined && params.status !== null && params.status !== '') {
        filtered = filtered.filter(a => a.status === params.status)
      }
      if (params.lowStock === 'true') {
        filtered = filtered.filter(a => a.quantity < a.minQuantity)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockAccessories.find(a => a.id === id) || null),
    findByAssetNumber: vi.fn(async (assetNumber: string) => mockAccessories.find(a => a.assetNumber === assetNumber) || null),
    create: vi.fn(async (data: any) => ({ id: mockAccessories.length + 1, ...data, brands: data.brandIds?.map((id: number) => mockBrands.find(b => b.id === id)) || [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })),
    update: vi.fn(async (id: number, data: any) => {
      const a = mockAccessories.find(a => a.id === id)
      return a ? { ...a, ...data, brands: data.brandIds?.map((bid: number) => mockBrands.find(b => b.id === bid)) || a.brands } : null
    }),
    remove: vi.fn(async (id: number) => mockAccessories.find(a => a.id === id) ? true : false)
  }))
}))

describe('Accessory Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()

    app.post('/test-login', async (req, reply) => {
      const t = await app.jwt.sign({ userId: 1, username: 'admin', roles: ['admin'] })
      return { token: t }
    })

    const loginRes = await app.inject({
      method: 'POST',
      url: '/test-login'
    })
    token = JSON.parse(loginRes.body).token
  })

  describe('GET /api/accessories (list)', () => {
    it('should return paginated accessory list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(5)
      expect(body.data.list.length).toBe(2)
      expect(body.data.list[0]).toHaveProperty('name')
      expect(body.data.list[0]).toHaveProperty('assetNumber')
      expect(body.data.list[0]).toHaveProperty('quantity')
      expect(body.data.list[0]).toHaveProperty('minQuantity')
    })

    it('should filter by keyword (name or assetNumber)', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories?keyword=金士顿',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })

    it('should filter by categoryId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories?categoryId=3',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })

    it('should filter by brandId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories?brandId=1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories?status=1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].name).toContain('8G')
    })

    it('should filter low stock items (quantity < minQuantity)', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories?lowStock=true',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].name).toContain('980 Pro')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /api/accessories/:id (detail)', () => {
    it('should return accessory detail with brands', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.name).toContain('i7-12700K')
      expect(Array.isArray(body.data.brands)).toBe(true)
      expect(body.data.brands.length).toBeGreaterThan(0)
      expect(body.data.brands[0]).toHaveProperty('id')
      expect(body.data.brands[0]).toHaveProperty('name')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/accessories/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/accessories (create)', () => {
    it('should create a new accessory with brands', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/accessories',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '三星 990 Pro 1TB',
          assetNumber: 'ACC-SSD-002',
          categoryId: 1,
          specifications: 'NVMe PCIe 4.0 1TB',
          quantity: 20,
          minQuantity: 5,
          status: '0',
          brandIds: [3]
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.name).toBe('三星 990 Pro 1TB')
      expect(body.data.assetNumber).toBe('ACC-SSD-002')
      expect(body.data.brands.length).toBe(1)
      expect(body.data.brands[0].name).toBe('三星')
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/accessories',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: 'a',
          assetNumber: '',
          categoryId: 1
        }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/accessories',
        payload: {
          name: '测试配件',
          assetNumber: 'TEST-001',
          categoryId: 1
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/accessories/:id (update)', () => {
    it('should update accessory info', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/accessories/1',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: 'Intel i7-12700KF',
          quantity: 60,
          brandIds: [1, 2]
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.name).toBe('Intel i7-12700KF')
      expect(body.data.quantity).toBe(60)
      expect(body.data.brands.length).toBe(2)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/accessories/999',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '不存在的配件'
        }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/accessories/1',
        payload: {
          name: '测试'
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/accessories/:id (delete)', () => {
    it('should delete accessory successfully', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/accessories/5',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.success).toBe(true)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/accessories/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/accessories/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })
})
