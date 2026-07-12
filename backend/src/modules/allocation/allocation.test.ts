import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import allocationRoutes from './routes.js'

const mockAllocations = [
  {
    id: 1,
    assetId: 1,
    assetType: 'device',
    ownerId: 2,
    ownerType: 'user',
    quantity: 1,
    allocationDate: '2024-06-01T00:00:00.000Z',
    expectedReturnDate: null,
    returnDate: null,
    status: 'active',
    note: '分配给张工',
    createTime: '2024-06-01T00:00:00.000Z',
    updateTime: null
  },
  {
    id: 2,
    assetId: 5,
    assetType: 'accessory',
    ownerId: 3,
    ownerType: 'user',
    quantity: 2,
    allocationDate: '2024-06-02T00:00:00.000Z',
    expectedReturnDate: '2024-12-31T00:00:00.000Z',
    returnDate: null,
    status: 'active',
    note: '分配内存条给李工',
    createTime: '2024-06-02T00:00:00.000Z',
    updateTime: null
  },
  {
    id: 3,
    assetId: 2,
    assetType: 'device',
    ownerId: 1,
    ownerType: 'user',
    quantity: 1,
    allocationDate: '2024-05-01T00:00:00.000Z',
    expectedReturnDate: null,
    returnDate: '2024-05-10T00:00:00.000Z',
    status: 'returned',
    note: '已归还',
    createTime: '2024-05-01T00:00:00.000Z',
    updateTime: '2024-05-10T00:00:00.000Z'
  },
  {
    id: 4,
    assetId: 1,
    assetType: 'device',
    ownerId: 4,
    ownerType: 'user',
    quantity: 1,
    allocationDate: '2024-06-10T00:00:00.000Z',
    expectedReturnDate: null,
    returnDate: null,
    status: 'reserved',
    note: '预约分配',
    createTime: '2024-06-10T00:00:00.000Z',
    updateTime: null
  }
]

vi.mock('./repository.js', () => ({
  AllocationRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockAllocations]
      if (params.assetType) {
        filtered = filtered.filter(a => a.assetType === params.assetType)
      }
      if (params.status) {
        filtered = filtered.filter(a => a.status === params.status)
      }
      if (params.ownerId !== undefined) {
        filtered = filtered.filter(a => a.ownerId === params.ownerId)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockAllocations.find(a => a.id === id) || null),
    create: vi.fn(async (data: any) => ({
      id: mockAllocations.length + 1,
      ...data,
      status: data.status || 'active',
      allocationDate: new Date().toISOString(),
      returnDate: null,
      createTime: new Date().toISOString(),
      updateTime: null
    })),
    updateReturn: vi.fn(async (id: number) => {
      const a = mockAllocations.find(a => a.id === id)
      if (a) {
        a.status = 'returned'
        a.returnDate = new Date().toISOString()
      }
      return a || null
    }),
    remove: vi.fn(async (id: number) => mockAllocations.some(a => a.id === id)),
    findDeviceById: vi.fn(async (id: number) => ({
      id,
      deviceNo: 'DEV-001',
      name: '张工的办公电脑',
      assetStatus: 'in_stock'
    })),
    findAccessoryById: vi.fn(async (id: number) => ({
      id,
      name: '内存条',
      assetNumber: 'ACC-001',
      quantity: 10,
      minQuantity: 2
    })),
    reduceAccessoryStock: vi.fn(async (accessoryId: number, quantity: number) => ({
      id: accessoryId,
      quantity: 10 - quantity
    })),
    restoreAccessoryStock: vi.fn(async (accessoryId: number, quantity: number) => ({
      id: accessoryId,
      quantity: 10 + quantity
    })),
    allocateAsset: vi.fn(async (data: any) => {
      const newAllocation = {
        id: mockAllocations.length + 1,
        ...data,
        status: data.status || 'active',
        allocationDate: new Date().toISOString(),
        returnDate: null,
        createTime: new Date().toISOString(),
        updateTime: null
      }
      mockAllocations.push(newAllocation as any)
      return newAllocation
    }),
    returnAllocation: vi.fn(async (id: number) => {
      const a = mockAllocations.find(a => a.id === id)
      if (a) {
        a.status = 'returned'
        a.returnDate = new Date().toISOString()
      }
      return a || null
    })
  }))
}))

describe('Allocation Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()

    app.post('/test-login', async (req) => {
      const body = req.body as any
      const t = await app.jwt.sign({
        userId: body?.userId ?? 1,
        username: body?.username ?? 'admin',
        deptId: body?.deptId,
        dataScope: body?.dataScope
      })
      return { token: t }
    })

    const loginRes = await app.inject({ method: 'POST', url: '/test-login' })
    token = JSON.parse(loginRes.body).token
  })

  describe('GET /api/allocations (list)', () => {
    it('should return paginated allocation list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/allocations?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(4)
      expect(body.data.list.length).toBe(2)
      expect(body.data.list[0]).toHaveProperty('assetType')
      expect(body.data.list[0]).toHaveProperty('ownerId')
    })

    it('should filter by assetType', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/allocations?assetType=device',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(3)
      expect(body.data.list.every((a: any) => a.assetType === 'device')).toBe(true)
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/allocations?status=active',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })

    it('should filter by ownerId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/allocations?ownerId=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].ownerId).toBe(2)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/allocations' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /api/allocations/:id (detail)', () => {
    it('should return allocation detail', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/allocations/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.assetType).toBe('device')
      expect(body.data.status).toBe('active')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/allocations/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/allocations/1' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/allocations (allocate)', () => {
    it('should create allocation for device', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/allocations',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          assetId: 1,
          assetType: 'device',
          ownerId: 5,
          ownerType: 'user',
          quantity: 1,
          note: '分配设备给新员工'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.assetType).toBe('device')
      expect(body.data.status).toBe('active')
    })

    it('should create allocation for accessory and reduce stock', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/allocations',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          assetId: 5,
          assetType: 'accessory',
          ownerId: 6,
          ownerType: 'user',
          quantity: 3,
          note: '分配内存条'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.assetType).toBe('accessory')
      expect(body.data.quantity).toBe(3)
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/allocations',
        headers: { Authorization: `Bearer ${token}` },
        payload: { assetId: 1 }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/allocations',
        payload: { assetId: 1, assetType: 'device', ownerId: 1, ownerType: 'user', quantity: 1 }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/allocations/:id/return (deallocate)', () => {
    it('should return allocation and restore stock for accessory', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/allocations/2/return',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('returned')
      expect(body.data.returnDate).toBeTruthy()
    })

    it('should return device allocation', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/allocations/1/return',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('returned')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/allocations/999/return',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'PUT', url: '/api/allocations/1/return' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/allocations/:id', () => {
    it('should delete allocation', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/allocations/3',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/allocations/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'DELETE', url: '/api/allocations/1' })
      expect(response.statusCode).toBe(401)
    })
  })
})
