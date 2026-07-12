import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import stocktakeRoutes from './routes.js'

const mockStocktakeItems = [
  { id: 1, stocktakeId: 1, assetId: 1, status: 'normal', scannedBy: 1, scannedAt: '2024-06-10T00:00:00.000Z', device: { id: 1, deviceNo: 'DEV-001', name: '张工的办公电脑' } },
  { id: 2, stocktakeId: 1, assetId: 2, status: 'pending', scannedBy: null, scannedAt: null, device: { id: 2, deviceNo: 'DEV-002', name: '李工的开发电脑' } },
  { id: 3, stocktakeId: 1, assetId: 3, status: 'missing', scannedBy: 1, scannedAt: '2024-06-10T00:00:00.000Z', device: { id: 3, deviceNo: 'DEV-003', name: '打印机' } }
]

const mockStocktakes = [
  {
    id: 1,
    name: '2024年6月技术部盘点',
    deptId: 1,
    dept: { id: 1, name: '技术部' },
    categoryId: 10,
    status: 'in_progress',
    managerId: 1,
    manager: { id: 1, nickName: '管理员' },
    startDate: '2024-06-01T00:00:00.000Z',
    endDate: '2024-06-30T00:00:00.000Z',
    items: mockStocktakeItems,
    createdAt: '2024-06-01T00:00:00.000Z',
    updatedAt: '2024-06-01T00:00:00.000Z'
  },
  {
    id: 2,
    name: '2024年6月行政部盘点',
    deptId: 2,
    dept: { id: 2, name: '行政部' },
    categoryId: null,
    status: 'completed',
    managerId: 1,
    manager: { id: 1, nickName: '管理员' },
    startDate: '2024-06-01T00:00:00.000Z',
    endDate: '2024-06-15T00:00:00.000Z',
    items: [],
    createdAt: '2024-06-01T00:00:00.000Z',
    updatedAt: '2024-06-15T00:00:00.000Z'
  }
]

vi.mock('./repository.js', () => ({
  StocktakeRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockStocktakes]
      if (params.keyword) filtered = filtered.filter(s => s.name.includes(params.keyword))
      if (params.deptId !== undefined) filtered = filtered.filter(s => s.deptId === params.deptId)
      if (params.status) filtered = filtered.filter(s => s.status === params.status)
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return { list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize), total }
    }),
    findById: vi.fn(async (id: number) => {
      const s = mockStocktakes.find(s => s.id === id)
      return s ? { ...s, items: mockStocktakeItems.filter(i => i.stocktakeId === id) } : null
    }),
    create: vi.fn(async (data: any) => ({
      id: mockStocktakes.length + 1,
      ...data,
      status: 'in_progress',
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })),
    findItemByDevice: vi.fn(async (stocktakeId: number, assetId: number) => {
      return mockStocktakeItems.find(i => i.stocktakeId === stocktakeId && i.assetId === assetId) || null
    }),
    scanItem: vi.fn(async (stocktakeId: number, assetId: number, scannedBy: number) => {
      const item = mockStocktakeItems.find(i => i.stocktakeId === stocktakeId && i.assetId === assetId)
      if (!item) return null
      return { ...item, status: 'normal', scannedBy, scannedAt: new Date().toISOString() }
    }),
    markMissing: vi.fn(async (stocktakeId: number, assetId: number, scannedBy: number) => {
      const item = mockStocktakeItems.find(i => i.stocktakeId === stocktakeId && i.assetId === assetId)
      if (!item) return null
      return { ...item, status: 'missing', scannedBy, scannedAt: new Date().toISOString() }
    }),
    updateStatus: vi.fn(async (id: number, status: string) => {
      const s = mockStocktakes.find(s => s.id === id)
      return s ? { ...s, status, updatedAt: new Date().toISOString() } : null
    }),
    findDevicesByDept: vi.fn(async (deptId: number, categoryId?: number) => {
      const devices = [
        { id: 1, deviceNo: 'DEV-001', name: '张工的办公电脑', deptId: 1, categoryId: 10 },
        { id: 2, deviceNo: 'DEV-002', name: '李工的开发电脑', deptId: 1, categoryId: 10 },
        { id: 3, deviceNo: 'DEV-003', name: '打印机', deptId: 1, categoryId: 20 }
      ]
      let filtered = devices.filter(d => d.deptId === deptId)
      if (categoryId !== undefined && categoryId !== null) {
        filtered = filtered.filter(d => d.categoryId === categoryId)
      }
      return filtered
    }),
    findDeviceByNo: vi.fn(async (deviceNo: string) => {
      const devices = [
        { id: 1, deviceNo: 'DEV-001', name: '张工的办公电脑' },
        { id: 2, deviceNo: 'DEV-002', name: '李工的开发电脑' },
        { id: 3, deviceNo: 'DEV-003', name: '打印机' }
      ]
      return devices.find(d => d.deviceNo === deviceNo) || null
    })
  }))
}))

describe('Stocktake Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    app.post('/test-login', async () => {
      const t = await app.jwt.sign({ userId: 1, username: 'admin', roles: ['admin'] })
      return { token: t }
    })
    app.post('/test-login-dept', async () => {
      const t = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })
      return { token: t }
    })
    const loginRes = await app.inject({ method: 'POST', url: '/test-login' })
    token = JSON.parse(loginRes.body).token
  })

  describe('GET /api/stocktakes (list)', () => {
    it('should return paginated stocktake list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/stocktakes?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(2)
      expect(body.data.list[0]).toHaveProperty('name')
      expect(body.data.list[0]).toHaveProperty('status')
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/stocktakes?status=in_progress',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].status).toBe('in_progress')
    })

    it('should filter by deptId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/stocktakes?deptId=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].deptName).toBe('行政部')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/stocktakes' })
      expect(response.statusCode).toBe(401)
    })

    it('should filter by deptId for non-admin user with dataScope', async () => {
      const deptToken = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })

      const response = await app.inject({
        method: 'GET',
        url: '/api/stocktakes',
        headers: { Authorization: `Bearer ${deptToken}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].deptId).toBe(1)
    })

    it('should not override user provided deptId', async () => {
      const deptToken = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })

      const response = await app.inject({
        method: 'GET',
        url: '/api/stocktakes?deptId=2',
        headers: { Authorization: `Bearer ${deptToken}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].deptId).toBe(2)
    })
  })

  describe('GET /api/stocktakes/:id (detail)', () => {
    it('should return stocktake detail with items', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/stocktakes/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.name).toContain('技术部')
      expect(Array.isArray(body.data.items)).toBe(true)
      expect(body.data.items.length).toBe(3)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/stocktakes/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/stocktakes/1' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/stocktakes (create)', () => {
    it('should create stocktake task with items from dept devices', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '2024年7月技术部盘点',
          deptId: 1,
          categoryId: 10,
          managerId: 1,
          startDate: '2024-07-01T00:00:00.000Z',
          endDate: '2024-07-31T00:00:00.000Z'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.name).toContain('7月')
      expect(body.data.status).toBe('in_progress')
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes',
        headers: { Authorization: `Bearer ${token}` },
        payload: { name: 'a' }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes',
        payload: { name: '测试盘点', deptId: 1, managerId: 1, startDate: '2024-01-01' }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/stocktakes/:id/scan', () => {
    it('should scan device by deviceNo and mark as normal', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes/1/scan',
        headers: { Authorization: `Bearer ${token}` },
        payload: { deviceNo: 'DEV-002' }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('normal')
      expect(body.data.scannedBy).toBe(1)
    })

    it('should return 404 when stocktake not found', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes/999/scan',
        headers: { Authorization: `Bearer ${token}` },
        payload: { deviceNo: 'DEV-001' }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 400 when stocktake is not in_progress', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes/2/scan',
        headers: { Authorization: `Bearer ${token}` },
        payload: { deviceNo: 'DEV-001' }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('盘点状态不允许扫描')
    })

    it('should return 400 when device does not exist', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes/1/scan',
        headers: { Authorization: `Bearer ${token}` },
        payload: { deviceNo: 'NONEXISTENT-001' }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('设备不存在')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/stocktakes/1/scan',
        payload: { deviceNo: 'DEV-001' }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/stocktakes/:id/close', () => {
    it('should close stocktake task', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/stocktakes/1/close',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('completed')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/stocktakes/999/close',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'PUT', url: '/api/stocktakes/1/close' })
      expect(response.statusCode).toBe(401)
    })
  })
})
