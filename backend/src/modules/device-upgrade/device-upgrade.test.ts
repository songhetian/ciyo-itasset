import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

const mockUpgrades = [
  {
    id: 1,
    deviceId: 1,
    accessoryId: 5,
    operationType: 'ADD',
    originalAccessoryId: null,
    quantity: 2,
    note: '增加内存条',
    deleted: false,
    createTime: '2024-06-01T00:00:00.000Z',
    updateTime: null,
    createBy: 1,
    updateBy: null
  },
  {
    id: 2,
    deviceId: 1,
    accessoryId: 3,
    operationType: 'REPLACE',
    originalAccessoryId: 2,
    quantity: 1,
    note: '替换硬盘',
    deleted: false,
    createTime: '2024-06-02T00:00:00.000Z',
    updateTime: null,
    createBy: 1,
    updateBy: null
  },
  {
    id: 3,
    deviceId: 2,
    accessoryId: 7,
    operationType: 'REMOVE',
    originalAccessoryId: null,
    quantity: 1,
    note: '移除显卡',
    deleted: false,
    createTime: '2024-06-03T00:00:00.000Z',
    updateTime: null,
    createBy: 2,
    updateBy: null
  },
  {
    id: 4,
    deviceId: 1,
    accessoryId: 8,
    operationType: 'ADD',
    originalAccessoryId: null,
    quantity: 1,
    note: '增加键盘',
    deleted: false,
    createTime: '2024-06-10T00:00:00.000Z',
    updateTime: null,
    createBy: 1,
    updateBy: null
  }
]

vi.mock('./repository.js', () => ({
  DeviceUpgradeRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockUpgrades]
      if (params.deviceId !== undefined) {
        filtered = filtered.filter(u => u.deviceId === params.deviceId)
      }
      if (params.operationType) {
        filtered = filtered.filter(u => u.operationType === params.operationType)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockUpgrades.find(u => u.id === id) || null),
    create: vi.fn(async (data: any) => {
      const newUpgrade = {
        id: mockUpgrades.length + 1,
        ...data,
        deleted: false,
        createTime: new Date().toISOString(),
        updateTime: null
      }
      mockUpgrades.push(newUpgrade as any)
      return newUpgrade
    }),
    performUpgrade: vi.fn(async (data: any) => {
      const newUpgrade = {
        id: mockUpgrades.length + 1,
        deviceId: data.deviceId,
        accessoryId: data.accessoryId,
        operationType: data.operationType,
        originalAccessoryId: data.originalAccessoryId ?? null,
        quantity: data.quantity,
        note: data.note ?? null,
        deleted: false,
        createTime: new Date().toISOString(),
        updateTime: null,
        createBy: data.operatorId
      }
      mockUpgrades.push(newUpgrade as any)
      return newUpgrade
    }),
    remove: vi.fn(async (id: number) => mockUpgrades.some(u => u.id === id))
  }))
}))

describe('DeviceUpgrade Module', () => {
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

  describe('GET /api/device-upgrades (list)', () => {
    it('should return paginated upgrade list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/device-upgrades?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(4)
      expect(body.data.list.length).toBe(2)
      expect(body.data.list[0]).toHaveProperty('operationType')
    })

    it('should filter by deviceId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/device-upgrades?deviceId=1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(3)
      expect(body.data.list.every((u: any) => u.deviceId === 1)).toBe(true)
    })

    it('should filter by operationType', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/device-upgrades?operationType=ADD',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
      expect(body.data.list.every((u: any) => u.operationType === 'ADD')).toBe(true)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/device-upgrades' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /api/device-upgrades/:id (detail)', () => {
    it('should return upgrade detail', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/device-upgrades/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.operationType).toBe('ADD')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/device-upgrades/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/device-upgrades/1' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/device-upgrades (create upgrade)', () => {
    it('should create ADD upgrade record', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/device-upgrades',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceId: 3,
          accessoryId: 10,
          operationType: 'ADD',
          quantity: 1,
          note: '添加新配件'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.operationType).toBe('ADD')
      expect(body.data.deviceId).toBe(3)
    })

    it('should create REPLACE upgrade record', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/device-upgrades',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceId: 1,
          accessoryId: 15,
          operationType: 'REPLACE',
          originalAccessoryId: 5,
          quantity: 1,
          note: '替换内存条'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.operationType).toBe('REPLACE')
      expect(body.data.originalAccessoryId).toBe(5)
    })

    it('should create REMOVE upgrade record', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/device-upgrades',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceId: 2,
          accessoryId: 7,
          operationType: 'REMOVE',
          quantity: 1,
          note: '移除配件'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.operationType).toBe('REMOVE')
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/device-upgrades',
        headers: { Authorization: `Bearer ${token}` },
        payload: { deviceId: 1 }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/device-upgrades',
        payload: { deviceId: 1, accessoryId: 1, operationType: 'ADD', quantity: 1 }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/device-upgrades/:id', () => {
    it('should delete upgrade record', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/device-upgrades/3',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/device-upgrades/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'DELETE', url: '/api/device-upgrades/1' })
      expect(response.statusCode).toBe(401)
    })
  })
})
