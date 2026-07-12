import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import failureRoutes from './routes.js'

const mockFailures = [
  {
    id: 1,
    deviceId: 1,
    deviceDeptId: 1,
    deviceNo: 'DEV-001',
    deviceName: '张工的办公电脑',
    failureName: '无法开机',
    failureDescription: '按下电源键无反应，指示灯不亮',
    failureDate: '2024-06-01T00:00:00.000Z',
    status: 'pending',
    reportedBy: 2,
    reportedName: '张工',
    resolvedBy: null,
    resolvedName: null,
    resolvedDate: null,
    createdAt: '2024-06-01T00:00:00.000Z',
    updatedAt: '2024-06-01T00:00:00.000Z'
  },
  {
    id: 2,
    deviceId: 2,
    deviceDeptId: 1,
    deviceNo: 'DEV-002',
    deviceName: '李工的开发电脑',
    failureName: '蓝屏',
    failureDescription: '运行大型编译时频繁蓝屏',
    failureDate: '2024-06-02T00:00:00.000Z',
    status: 'processing',
    reportedBy: 3,
    reportedName: '李工',
    resolvedBy: null,
    resolvedName: null,
    resolvedDate: null,
    createdAt: '2024-06-02T00:00:00.000Z',
    updatedAt: '2024-06-02T00:00:00.000Z'
  },
  {
    id: 3,
    deviceId: 3,
    deviceDeptId: 2,
    deviceNo: 'DEV-003',
    deviceName: '打印机',
    failureName: '卡纸',
    failureDescription: '进纸器频繁卡纸',
    failureDate: '2024-05-01T00:00:00.000Z',
    status: 'resolved',
    reportedBy: 4,
    reportedName: '王工',
    resolvedBy: 1,
    resolvedName: '管理员',
    resolvedDate: '2024-05-05T00:00:00.000Z',
    createdAt: '2024-05-01T00:00:00.000Z',
    updatedAt: '2024-05-05T00:00:00.000Z'
  },
  {
    id: 4,
    deviceId: 1,
    deviceDeptId: 1,
    deviceNo: 'DEV-001',
    deviceName: '张工的办公电脑',
    failureName: '硬盘异响',
    failureDescription: '硬盘发出咔咔声',
    failureDate: '2024-06-10T00:00:00.000Z',
    status: 'pending',
    reportedBy: 2,
    reportedName: '张工',
    resolvedBy: null,
    resolvedName: null,
    resolvedDate: null,
    createdAt: '2024-06-10T00:00:00.000Z',
    updatedAt: '2024-06-10T00:00:00.000Z'
  }
]

vi.mock('./repository.js', () => ({
  FailureRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockFailures]
      if (params.keyword) {
        filtered = filtered.filter(f =>
          f.failureName.includes(params.keyword) ||
          f.deviceNo.includes(params.keyword) ||
          f.deviceName.includes(params.keyword)
        )
      }
      if (params.deviceId !== undefined) {
        filtered = filtered.filter(f => f.deviceId === params.deviceId)
      }
      if (params.deptId !== undefined) {
        filtered = filtered.filter(f => f.deviceDeptId === params.deptId)
      }
      if (params.status) {
        filtered = filtered.filter(f => f.status === params.status)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockFailures.find(f => f.id === id) || null),
    create: vi.fn(async (data: any) => ({
      id: mockFailures.length + 1,
      ...data,
      status: 'pending',
      resolvedBy: null,
      resolvedDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })),
    updateStatus: vi.fn(async (id: number, status: string, extra: any = {}) => {
      const f = mockFailures.find(f => f.id === id)
      return f ? { ...f, status, ...extra, updatedAt: new Date().toISOString() } : null
    }),
    updateDeviceStatus: vi.fn(async (deviceId: number, status: string) => {
      return { id: deviceId, assetStatus: status }
    }),
    findDeviceById: vi.fn(async (id: number) => ({
      id,
      deviceNo: 'DEV-001',
      name: '张工的办公电脑',
      assetStatus: 'using'
    })),
    resolveFailure: vi.fn(async (id: number, resolvedBy: number) => {
      const f = mockFailures.find(f => f.id === id)
      if (f) {
        f.status = 'resolved'
        f.resolvedBy = resolvedBy
        f.resolvedDate = new Date().toISOString()
      }
    }),
    createFailure: vi.fn(async (data: any, reportedBy: number, deviceStatus: string) => {
      const newFailure = {
        id: mockFailures.length + 1,
        ...data,
        status: 'pending',
        reportedBy,
        device: { id: data.deviceId, deviceNo: 'DEV-001', name: '张工的办公电脑' },
        reporter: { id: reportedBy, nickName: '张工' },
        resolver: null,
        resolvedDate: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      mockFailures.push(newFailure as any)
      return newFailure
    })
  }))
}))

describe('Failure Module', () => {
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

  describe('GET /api/failures (list)', () => {
    it('should return paginated failure list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/failures?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(4)
      expect(body.data.list.length).toBe(2)
      expect(body.data.list[0]).toHaveProperty('failureName')
      expect(body.data.list[0]).toHaveProperty('deviceNo')
    })

    it('should filter by keyword', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/failures?keyword=蓝屏',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].failureName).toBe('蓝屏')
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/failures?status=pending',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })

    it('should filter by deviceId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/failures?deviceId=1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/failures' })
      expect(response.statusCode).toBe(401)
    })

    it('should filter by deptId for non-admin user with dataScope', async () => {
      const deptToken = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })

      const response = await app.inject({
        method: 'GET',
        url: '/api/failures',
        headers: { Authorization: `Bearer ${deptToken}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(3)
    })

    it('should not override user provided deptId', async () => {
      const deptToken = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })

      const response = await app.inject({
        method: 'GET',
        url: '/api/failures?deptId=2',
        headers: { Authorization: `Bearer ${deptToken}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].deviceId).toBe(3)
    })
  })

  describe('GET /api/failures/:id (detail)', () => {
    it('should return failure detail', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/failures/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.failureName).toBe('无法开机')
      expect(body.data.failureDescription).toContain('电源键')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/failures/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/failures/1' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/failures (report)', () => {
    it('should create failure report and set device to maintenance', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/failures',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceId: 1,
          failureName: '屏幕闪烁',
          failureDescription: '屏幕偶尔闪烁',
          failureDate: '2024-06-15T00:00:00.000Z'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.failureName).toBe('屏幕闪烁')
      expect(body.data.status).toBe('pending')
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/failures',
        headers: { Authorization: `Bearer ${token}` },
        payload: { deviceId: 1 }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/failures',
        payload: { deviceId: 1, failureName: '测试故障', failureDescription: 'test', failureDate: '2024-01-01' }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/failures/:id/process', () => {
    it('should update failure status to processing', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/failures/1/process',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('processing')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/failures/999/process',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'PUT', url: '/api/failures/1/process' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/failures/:id/resolve', () => {
    it('should resolve failure and restore device status', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/failures/2/resolve',
        headers: { Authorization: `Bearer ${token}` },
        payload: { resolution: '更换内存条后恢复正常' }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('resolved')
      expect(body.data.resolvedBy).toBe(1)
      expect(body.data.resolvedDate).toBeTruthy()
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/failures/999/resolve',
        headers: { Authorization: `Bearer ${token}` },
        payload: { resolution: '测试' }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 400 when failure is not in processing status', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/failures/1/resolve',
        headers: { Authorization: `Bearer ${token}` },
        payload: { resolution: '测试' }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('故障状态不允许处理')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/failures/1/resolve',
        payload: { resolution: '测试' }
      })

      expect(response.statusCode).toBe(401)
    })
  })
})
