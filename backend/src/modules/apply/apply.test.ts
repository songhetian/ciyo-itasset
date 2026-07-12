import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

const mockApplies = [
  {
    id: 1,
    applyNo: 'APP-20240601-0001',
    applyType: 'device',
    assetId: 1,
    assetType: 'device',
    applicantId: 2,
    applicantDeptId: 1,
    description: '申请领用办公电脑',
    quantity: 1,
    status: 'pending',
    approverId: null,
    approvalTime: null,
    approvalNote: null,
    createTime: '2024-06-01T00:00:00.000Z',
    updateTime: null
  },
  {
    id: 2,
    applyNo: 'APP-20240602-0002',
    applyType: 'accessory',
    assetId: 5,
    assetType: 'accessory',
    applicantId: 3,
    applicantDeptId: 1,
    description: '申请领用内存条',
    quantity: 2,
    status: 'approved',
    approverId: 1,
    approvalTime: '2024-06-02T10:00:00.000Z',
    approvalNote: '同意',
    createTime: '2024-06-02T00:00:00.000Z',
    updateTime: '2024-06-02T10:00:00.000Z'
  },
  {
    id: 3,
    applyNo: 'APP-20240603-0003',
    applyType: 'repair',
    assetId: 2,
    assetType: 'device',
    applicantId: 4,
    applicantDeptId: 2,
    description: '电脑蓝屏需要维修',
    quantity: 1,
    status: 'completed',
    approverId: 1,
    approvalTime: '2024-06-03T10:00:00.000Z',
    approvalNote: '已安排维修',
    createTime: '2024-06-03T00:00:00.000Z',
    updateTime: '2024-06-03T15:00:00.000Z'
  },
  {
    id: 4,
    applyNo: 'APP-20240604-0004',
    applyType: 'device',
    assetId: 3,
    assetType: 'device',
    applicantId: 2,
    applicantDeptId: 1,
    description: '申请领用第二台电脑',
    quantity: 1,
    status: 'rejected',
    approverId: 1,
    approvalTime: '2024-06-04T10:00:00.000Z',
    approvalNote: '已有设备，暂不分配',
    createTime: '2024-06-04T00:00:00.000Z',
    updateTime: '2024-06-04T10:00:00.000Z'
  }
]

vi.mock('./repository.js', () => ({
  ApplyRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockApplies]
      if (params.applyType) {
        filtered = filtered.filter(a => a.applyType === params.applyType)
      }
      if (params.status) {
        filtered = filtered.filter(a => a.status === params.status)
      }
      if (params.applicantId !== undefined) {
        filtered = filtered.filter(a => a.applicantId === params.applicantId)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockApplies.find(a => a.id === id) || null),
    generateApplyNo: vi.fn(async () => `APP-${Date.now()}`),
    create: vi.fn(async (data: any) => {
      const newApply = {
        id: mockApplies.length + 1,
        applyNo: data.applyNo || `APP-${Date.now()}`,
        ...data,
        status: 'pending',
        approverId: null,
        approvalTime: null,
        approvalNote: null,
        createTime: new Date().toISOString(),
        updateTime: null
      }
      mockApplies.push(newApply as any)
      return newApply
    }),
    updateStatus: vi.fn(async (id: number, status: string, extra: any = {}) => {
      const a = mockApplies.find(a => a.id === id)
      if (a) {
        a.status = status
        Object.assign(a, extra)
        a.updateTime = new Date().toISOString()
      }
      return a || null
    }),
    remove: vi.fn(async (id: number) => mockApplies.some(a => a.id === id)),
    findDeviceById: vi.fn(async (id: number) => ({
      id,
      deviceNo: 'DEV-001',
      name: '办公电脑',
      assetStatus: 'in_stock'
    })),
    findAccessoryById: vi.fn(async (id: number) => ({
      id,
      name: '内存条',
      assetNumber: 'ACC-001',
      quantity: 10,
      minQuantity: 2
    })),
    createAllocationForApproval: vi.fn(async (apply: any, approverId: number) => ({
      id: 100,
      assetId: apply.assetId,
      assetType: apply.assetType || apply.applyType,
      ownerId: apply.applicantId,
      ownerType: 'user',
      quantity: apply.quantity,
      status: 'active',
      allocationDate: new Date().toISOString(),
      returnDate: null,
      note: `申请审批自动分配: ${apply.applyNo}`
    })),
    createMaintenanceForApproval: vi.fn(async (apply: any, approverId: number) => ({
      id: 200,
      deviceId: apply.assetId,
      failureId: null,
      maintenanceType: 'HARDWARE',
      description: apply.description || '维修申请',
      status: 'pending',
      assigneeId: null,
      createTime: new Date().toISOString()
    })),
    approveApply: vi.fn(async (id: number, approverId: number, approvalNote: string | null, apply: any) => {
      const a = mockApplies.find(a => a.id === id)
      if (a) {
        a.status = 'approved'
        a.approverId = approverId
        a.approvalTime = new Date().toISOString()
        a.approvalNote = approvalNote
      }
      // 模拟审批通过后创建关联记录
      if (apply.applyType === 'repair') {
        return { apply: a, maintenance: { id: 200 } }
      }
      return { apply: a, allocation: { id: 100 } }
    })
  }))
}))
vi.mock('../../lib/code-generator.js', () => ({
  generateCode: vi.fn(async (entityType: string, prefix: string) => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    return `${prefix}-${dateStr}-0001`
  })
}))


describe('Apply Module', () => {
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

  describe('GET /api/applications (list)', () => {
    it('should return paginated application list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/applications?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data.total).toBe(4)
      expect(body.data.list.length).toBe(2)
      expect(body.data.list[0]).toHaveProperty('applyNo')
      expect(body.data.list[0]).toHaveProperty('applyType')
    })

    it('should filter by applyType', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/applications?applyType=device',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
      expect(body.data.list.every((a: any) => a.applyType === 'device')).toBe(true)
    })

    it('should filter by status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/applications?status=pending',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].status).toBe('pending')
    })

    it('should filter by applicantId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/applications?applicantId=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
      expect(body.data.list.every((a: any) => a.applicantId === 2)).toBe(true)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/applications' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /api/applications/:id (detail)', () => {
    it('should return application detail', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/applications/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.applyType).toBe('device')
      expect(body.data.status).toBe('pending')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/applications/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/applications/1' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/applications (create)', () => {
    it('should create device application', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/applications',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          applyType: 'device',
          assetId: 1,
          assetType: 'device',
          description: '申请领用设备',
          quantity: 1
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.applyType).toBe('device')
      expect(body.data.status).toBe('pending')
      expect(body.data.applyNo).toBeTruthy()
    })

    it('should create accessory application', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/applications',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          applyType: 'accessory',
          assetId: 5,
          assetType: 'accessory',
          description: '申请领用配件',
          quantity: 3
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.applyType).toBe('accessory')
      expect(body.data.quantity).toBe(3)
    })

    it('should create repair application', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/applications',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          applyType: 'repair',
          assetId: 2,
          assetType: 'device',
          description: '设备故障需要维修',
          quantity: 1
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.applyType).toBe('repair')
    })

    it('should auto-generate applyNo when not provided', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/applications',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          applyType: 'device',
          assetId: 1,
          assetType: 'device',
          description: '测试自动生成申请编号',
          quantity: 1
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.applyNo).toBeTruthy()
      expect(body.data.applyNo).toMatch(/^APL-\d{8}-\d{4}$/)
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/applications',
        headers: { Authorization: `Bearer ${token}` },
        payload: { applyType: 'device' }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/applications',
        payload: { applyType: 'device', assetId: 1, description: 'test', quantity: 1 }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/applications/:id/approve', () => {
    it('should approve device application and create allocation', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/1/approve',
        headers: { Authorization: `Bearer ${token}` },
        payload: { approvalNote: '同意分配' }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('approved')
      expect(body.data.approverId).toBe(1)
      expect(body.data.approvalTime).toBeTruthy()
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/999/approve',
        headers: { Authorization: `Bearer ${token}` },
        payload: { approvalNote: '同意' }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 400 when application is not pending', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/2/approve',
        headers: { Authorization: `Bearer ${token}` },
        payload: { approvalNote: '同意' }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('申请状态不允许审批')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/1/approve',
        payload: { approvalNote: '同意' }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/applications/:id/reject', () => {
    it('should reject application', async () => {
      // 先创建一个新的 pending 申请用于测试 reject
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/applications',
        headers: { Authorization: `Bearer ${token}` },
        payload: { applyType: 'device', assetId: 1, description: '测试拒绝', quantity: 1 }
      })
      const newId = JSON.parse(createRes.body).data.id

      const response = await app.inject({
        method: 'PUT',
        url: `/api/applications/${newId}/reject`,
        headers: { Authorization: `Bearer ${token}` },
        payload: { approvalNote: '不符合条件' }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('rejected')
      expect(body.data.approvalNote).toBe('不符合条件')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/999/reject',
        headers: { Authorization: `Bearer ${token}` },
        payload: { approvalNote: '拒绝' }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/1/reject',
        payload: { approvalNote: '拒绝' }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/applications/:id/complete', () => {
    it('should complete approved application', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/2/complete',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.status).toBe('completed')
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/applications/999/complete',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'PUT', url: '/api/applications/1/complete' })
      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/applications/:id', () => {
    it('should delete application', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/applications/4',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
    })

    it('should return 404 when not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/applications/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({ method: 'DELETE', url: '/api/applications/1' })
      expect(response.statusCode).toBe(401)
    })
  })
})
