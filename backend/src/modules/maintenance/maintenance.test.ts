import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import maintenanceRoutes from './routes.js'

const mockMaintenances = [
  {
    id: 1,
    deviceId: 1,
    deviceDeptId: 1,
    deviceNo: 'DEV-001',
    deviceName: '张工的办公电脑',
    failureId: 1,
    failureName: '无法开机',
    maintenanceType: '内部维修',
    description: '电源模块更换',
    status: 'pending',
    assigneeId: 1,
    assigneeName: '管理员',
    createTime: '2024-06-01T00:00:00.000Z',
    completeTime: null,
    createdAt: '2024-06-01T00:00:00.000Z',
    updatedAt: '2024-06-01T00:00:00.000Z'
  },
  {
    id: 2,
    deviceId: 2,
    deviceDeptId: 1,
    deviceNo: 'DEV-002',
    deviceName: '李工的开发电脑',
    failureId: 2,
    failureName: '蓝屏',
    maintenanceType: '外部送修',
    description: '送修主板',
    status: 'in_progress',
    assigneeId: 1,
    assigneeName: '管理员',
    createTime: '2024-06-02T00:00:00.000Z',
    completeTime: null,
    createdAt: '2024-06-02T00:00:00.000Z',
    updatedAt: '2024-06-02T00:00:00.000Z'
  },
  {
    id: 3,
    deviceId: 3,
    deviceDeptId: 2,
    deviceNo: 'DEV-003',
    deviceName: '打印机',
    failureId: 3,
    failureName: '卡纸',
    maintenanceType: '内部维修',
    description: '清洁进纸器',
    status: 'completed',
    assigneeId: 1,
    assigneeName: '管理员',
    createTime: '2024-05-01T00:00:00.000Z',
    completeTime: '2024-05-05T00:00:00.000Z',
    createdAt: '2024-05-01T00:00:00.000Z',
    updatedAt: '2024-05-05T00:00:00.000Z'
  }
]

vi.mock('./repository.js', () => ({
  MaintenanceRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockMaintenances]
      if (params.keyword) {
        filtered = filtered.filter(m =>
          m.description.includes(params.keyword) ||
          m.deviceNo.includes(params.keyword) ||
          m.deviceName.includes(params.keyword)
        )
      }
      if (params.deviceId !== undefined) filtered = filtered.filter(m => m.deviceId === params.deviceId)
      if (params.deptId !== undefined) filtered = filtered.filter(m => m.deviceDeptId === params.deptId)
      if (params.status) filtered = filtered.filter(m => m.status === params.status)
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return { list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize), total }
    }),
    findById: vi.fn(async (id: number) => mockMaintenances.find(m => m.id === id) || null),
    create: vi.fn(async (data: any) => ({
      id: mockMaintenances.length + 1,
      ...data,
      status: 'pending',
      completeTime: null,
      createTime: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })),
    updateStatus: vi.fn(async (id: number, status: string, extra: any = {}) => {
      const m = mockMaintenances.find(m => m.id === id)
      return m ? { ...m, status, ...extra, updatedAt: new Date().toISOString() } : null
    }),
    updateDeviceStatus: vi.fn(async (deviceId: number, status: string) => ({ id: deviceId, assetStatus: status })),
    completeMaintenance: vi.fn(async (id: number) => {
      const m = mockMaintenances.find(m => m.id === id)
      if (m) {
        m.status = 'completed'
        m.completeTime = new Date().toISOString()
      }
    })
  }))
}))

describe('Maintenance Module', () => {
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

  describe('GET /api/maintenances (list)', () => {
    it('should return paginated maintenance list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/maintenances?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(3)
      expect(body.data.list.length).toBe(2)
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/maintenances?status=completed',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].status).toBe('completed')
    })

    it('should filter by deviceId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/maintenances?deviceId=1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/maintenances' })
      expect(response.statusCode).toBe(401)
    })

    it('should filter by deptId for non-admin user with dataScope', async () => {
      const deptToken = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })

      const response = await app.inject({
        method: 'GET',
        url: '/api/maintenances',
        headers: { Authorization: `Bearer ${deptToken}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })

    it('should not override user provided deptId', async () => {
      const deptToken = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })

      const response = await app.inject({
        method: 'GET',
        url: '/api/maintenances?deptId=2',
        headers: { Authorization: `Bearer ${deptToken}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].deviceId).toBe(3)
    })
  })

  describe('GET /api/maintenances/:id (detail)', () => {
    it('should return maintenance detail', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/maintenances/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.maintenanceType).toBe('内部维修')
      expect(body.data.description).toContain('电源')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/maintenances/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/maintenances/1' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/maintenances (create)', () => {
    it('should create maintenance order linked to failure', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/maintenances',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          deviceId: 1,
          failureId: 4,
          maintenanceType: '外部送修',
          description: '送修硬盘',
          assigneeId: 1
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.maintenanceType).toBe('外部送修')
      expect(body.data.status).toBe('pending')
      expect(body.data.failureId).toBe(4)
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/maintenances',
        headers: { Authorization: `Bearer ${token}` },
        payload: { deviceId: 1 }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/maintenances',
        payload: { deviceId: 1, maintenanceType: '内部维修', description: '测试' }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/maintenances/:id/complete', () => {
    it('should complete maintenance and restore device to using', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/maintenances/2/complete',
        headers: { Authorization: `Bearer ${token}` },
        payload: { result: '主板更换完成，测试通过' }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('completed')
      expect(body.data.completeTime).toBeTruthy()
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/maintenances/999/complete',
        headers: { Authorization: `Bearer ${token}` },
        payload: { result: '测试' }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 400 when maintenance is not in processing status', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/maintenances/1/complete',
        headers: { Authorization: `Bearer ${token}` },
        payload: { result: '测试' }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('维修状态不允许完成')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/maintenances/1/complete',
        payload: { result: '测试' }
      })

      expect(response.statusCode).toBe(401)
    })
  })
})
