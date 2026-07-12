import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import deviceRoutes from './routes.js'

const mockModels = [
  {
    id: 1,
    name: '办公电脑标准版',
    modelNumber: 'MODEL-OFFICE-001',
    categoryId: 10,
    accessories: [
      { accessoryId: 1, quantity: 1, accessory: { id: 1, name: 'Intel i7-12700K', assetNumber: 'ACC-CPU-001', specifications: '12核' } },
      { accessoryId: 2, quantity: 2, accessory: { id: 2, name: '金士顿 16G DDR4', assetNumber: 'ACC-MEM-001', specifications: '16GB' } }
    ]
  }
]

const mockDeviceAccessories = [
  { id: 1, deviceId: 1, accessoryId: 1, quantity: 1, accessory: { id: 1, name: 'Intel i7-12700K', assetNumber: 'ACC-CPU-001', specifications: '12核' } },
  { id: 2, deviceId: 1, accessoryId: 2, quantity: 2, accessory: { id: 2, name: '金士顿 16G DDR4', assetNumber: 'ACC-MEM-001', specifications: '16GB' } }
]

const mockDevices = [
  {
    id: 1,
    deviceNo: 'DEV-001',
    name: '张工的办公电脑',
    serialNumber: 'SN20240101001',
    modelId: 1,
    modelName: '办公电脑标准版',
    categoryId: 10,
    assetsStatus: 'in_stock',
    purchaseDate: '2024-01-01T00:00:00.000Z',
    warrantyDate: '2027-01-01T00:00:00.000Z',
    assignedTo: null,
    deptId: null,
    description: '标准办公配置',
    createTime: '2024-01-01T00:00:00.000Z',
    updateTime: '2024-01-01T00:00:00.000Z',
    accessories: mockDeviceAccessories
  },
  {
    id: 2,
    deviceNo: 'DEV-002',
    name: '李工的开发电脑',
    serialNumber: 'SN20240102002',
    modelId: 1,
    modelName: '办公电脑标准版',
    categoryId: 10,
    assetsStatus: 'using',
    purchaseDate: '2024-01-02T00:00:00.000Z',
    warrantyDate: '2027-01-02T00:00:00.000Z',
    assignedTo: 2,
    deptId: 1,
    description: '已分配给李工',
    createTime: '2024-01-02T00:00:00.000Z',
    updateTime: '2024-01-02T00:00:00.000Z',
    accessories: []
  },
  {
    id: 3,
    deviceNo: 'DEV-003',
    name: '打印机',
    serialNumber: 'SN20240103003',
    modelId: 2,
    modelName: 'HP打印机M403d',
    categoryId: 20,
    assetsStatus: 'repairing',
    purchaseDate: '2024-01-03T00:00:00.000Z',
    warrantyDate: '2026-01-03T00:00:00.000Z',
    assignedTo: null,
    deptId: 2,
    description: '维修中',
    createTime: '2024-01-03T00:00:00.000Z',
    updateTime: '2024-01-03T00:00:00.000Z',
    accessories: []
  },
  {
    id: 4,
    deviceNo: 'DEV-004',
    name: '旧电脑',
    serialNumber: 'SN20240104004',
    modelId: 1,
    modelName: '办公电脑标准版',
    categoryId: 10,
    assetsStatus: 'scrapped',
    purchaseDate: '2020-01-04T00:00:00.000Z',
    warrantyDate: '2023-01-04T00:00:00.000Z',
    assignedTo: null,
    deptId: null,
    description: '已报废',
    createTime: '2020-01-04T00:00:00.000Z',
    updateTime: '2024-06-01T00:00:00.000Z',
    accessories: []
  }
]

vi.mock('./repository.js', () => ({
  DeviceRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockDevices]
      if (params.keyword) {
        filtered = filtered.filter(d =>
          d.deviceNo.includes(params.keyword) ||
          d.name.includes(params.keyword) ||
          d.serialNumber.includes(params.keyword)
        )
      }
      if (params.modelId !== undefined) {
        filtered = filtered.filter(d => d.modelId === params.modelId)
      }
      if (params.categoryId !== undefined) {
        filtered = filtered.filter(d => d.categoryId === params.categoryId)
      }
      if (params.assetStatus) {
        filtered = filtered.filter(d => d.assetsStatus === params.assetStatus)
      }
      if (params.deptId !== undefined) {
        filtered = filtered.filter(d => d.deptId === params.deptId)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => {
      const d = mockDevices.find(d => d.id === id)
      return d ? { ...d, accessories: d.accessories || [] } : null
    }),
    findByDeviceNo: vi.fn(async (deviceNo: string) => mockDevices.find(d => d.deviceNo === deviceNo) || null),
    create: vi.fn(async (data: any) => {
      const id = mockDevices.length + 1
      const model = mockModels.find(m => m.id === data.modelId)
      const accessories = model?.accessories.map((ma: any, idx: number) => ({
        id: idx + 100,
        deviceId: id,
        accessoryId: ma.accessoryId,
        quantity: ma.quantity,
        accessory: ma.accessory
      })) || []
      return {
        id,
        ...data,
        modelName: model?.name || '',
        assetsStatus: data.assetsStatus || 'in_stock',
        accessories,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }
    }),
    update: vi.fn(async (id: number, data: any) => {
      const d = mockDevices.find(d => d.id === id)
      return d ? { ...d, ...data } : null
    }),
    remove: vi.fn(async (id: number) => mockDevices.find(d => d.id === id) ? true : false),
    updateStatus: vi.fn(async (id: number, status: string, extra: any = {}) => {
      const d = mockDevices.find(d => d.id === id)
      if (!d) return null
      return { ...d, assetsStatus: status, ...extra }
    }),
    findAccessories: vi.fn(async (deviceId: number) => {
      return mockDeviceAccessories.filter(a => a.deviceId === deviceId)
    }),
    addAccessory: vi.fn(async (deviceId: number, accessoryId: number, quantity: number) => {
      const acc = { id: Date.now(), deviceId, accessoryId, quantity, accessory: { id: accessoryId, name: '新增配件', assetNumber: 'NEW', specifications: '' } }
      return acc
    }),
    removeAccessory: vi.fn(async (deviceId: number, accessoryId: number) => {
      return true
    }),
    updateAccessoryQuantity: vi.fn(async (deviceId: number, accessoryId: number, quantity: number) => {
      const acc = mockDeviceAccessories.find(a => a.deviceId === deviceId && a.accessoryId === accessoryId)
      return acc ? { ...acc, quantity } : null
    }),
    findModelById: vi.fn(async (id: number) => mockModels.find(m => m.id === id) || null),
    recordUpgrade: vi.fn(async (data: any) => ({ id: 1, ...data, createTime: new Date().toISOString() })),
    performUpgrade: vi.fn(async () => {})
  }))
}))
vi.mock('../../lib/code-generator.js', () => ({
  generateCode: vi.fn(async (entityType: string, prefix: string) => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    return `${prefix}-${dateStr}-0001`
  })
}))


describe('Device Module', () => {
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

  describe('GET /api/devices (list)', () => {
    it('should return paginated device list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(4)
      expect(body.data.list.length).toBe(2)
      expect(body.data.list[0]).toHaveProperty('deviceNo')
      expect(body.data.list[0]).toHaveProperty('name')
      expect(body.data.list[0]).toHaveProperty('assetStatus')
    })

    it('should filter by keyword (deviceNo/name/serial)', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices?keyword=DEV-001',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].deviceNo).toBe('DEV-001')
    })

    it('should filter by assetStatus', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices?assetStatus=in_stock',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
    })

    it('should filter by categoryId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices?categoryId=10',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(3)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /api/devices/:id (detail)', () => {
    it('should return device detail with accessories', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.deviceNo).toBe('DEV-001')
      expect(Array.isArray(body.data.accessories)).toBe(true)
      expect(body.data.accessories.length).toBe(2)
      expect(body.data.accessories[0]).toHaveProperty('accessoryId')
      expect(body.data.accessories[0]).toHaveProperty('quantity')
      expect(body.data.accessories[0].accessory).toHaveProperty('name')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/devices/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/devices (create)', () => {
    it('should create device based on model with initial accessories', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceNo: 'DEV-005',
          name: '新员工电脑',
          serial: 'SN20240105005',
          modelId: 1,
          categoryId: 10,
          description: '新员工入职配置'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.deviceNo).toBe('DEV-005')
      expect(body.data.assetStatus).toBe('in_stock')
      expect(body.data.accessories.length).toBe(2)
      const memAcc = body.data.accessories.find((a: any) => a.accessory.name.includes('金士顿'))
      expect(memAcc.quantity).toBe(2)
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceNo: '',
          modelId: 1
        }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 400 when model does not exist', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceNo: 'DEV-999',
          name: '测试设备',
          modelId: 999,
          categoryId: 10
        }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('型号不存在')
    })

    it('should return 409 when deviceNo already exists', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceNo: 'DEV-001',
          name: '重复编号设备',
          modelId: 1,
          categoryId: 10
        }
      })

      expect(response.statusCode).toBe(409)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('设备编号已存在')
    })

    it('should auto-generate deviceNo when not provided', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '自动生成编号设备',
          modelId: 1,
          categoryId: 10,
          description: '测试自动生成设备编号'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.deviceNo).toBeTruthy()
      expect(body.data.deviceNo).toMatch(/^DEV-\d{8}-\d{4}$/)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices',
        payload: {
          deviceNo: 'TEST-001',
          name: 'Test Device',
          modelId: 1,
          categoryId: 1
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/devices/:id (update)', () => {
    it('should update device info', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/devices/1',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '更新后的设备名称',
          description: '更新描述'
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.name).toBe('更新后的设备名称')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/devices/999',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          name: '不存在的设备'
        }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/devices/1',
        payload: {
          name: '测试'
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/devices/:id (delete)', () => {
    it('should delete device successfully', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/devices/4',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.success).toBe(true)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/devices/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/devices/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/devices/:id/allocate (allocate)', () => {
    it('should allocate device to user', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/1/allocate',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          userId: 3,
          deptId: 1
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.assetStatus).toBe('using')
      expect(body.data.assignedTo).toBe(3)
      expect(body.data.deptId).toBe(1)
    })

    it('should return 404 when device not found', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/999/allocate',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          userId: 3,
          deptId: 1
        }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 400 when device is not in_stock', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/2/allocate',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          userId: 3,
          deptId: 1
        }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('设备当前状态不允许分配')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/1/allocate',
        payload: {
          userId: 3,
          deptId: 1
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/devices/:id/scrap (scrap)', () => {
    it('should scrap device', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/3/scrap',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          reason: '设备老化，无法修复'
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.assetStatus).toBe('scrapped')
    })

    it('should return 404 when device not found', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/999/scrap',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/1/scrap'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/devices/:id/upgrade (upgrade)', () => {
    it('should add accessory to device', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/1/upgrade',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          operationType: 'ADD',
          accessoryId: 3,
          quantity: 1,
          note: '新增一条固态硬盘'
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.success).toBe(true)
    })

    it('should return 400 for invalid operation type', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/1/upgrade',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          operationType: 'INVALID',
          accessoryId: 1,
          quantity: 1
        }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 404 when device not found', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/999/upgrade',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          operationType: 'ADD',
          accessoryId: 3,
          quantity: 1
        }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/devices/1/upgrade',
        payload: {
          operationType: 'ADD',
          accessoryId: 3,
          quantity: 1
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })
})
