import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'
import roleRoutes from './routes.js'

const mockRoles = [
  { id: 1, roleName: '超级管理员', roleCode: 'admin', status: '0', remark: '拥有所有权限', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
  { id: 2, roleName: '普通用户', roleCode: 'user', status: '0', remark: '普通用户权限', createdAt: '2024-01-02T00:00:00.000Z', updatedAt: '2024-01-02T00:00:00.000Z' },
  { id: 3, roleName: '访客', roleCode: 'guest', status: '1', remark: '只读权限', createdAt: '2024-01-03T00:00:00.000Z', updatedAt: '2024-01-03T00:00:00.000Z' }
]

const mockUserRoles = {
  1: [1],
  2: [2]
}

vi.mock('./repository.js', () => ({
  RoleRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockRoles]
      if (params.keyword) {
        filtered = filtered.filter(r =>
          r.roleName.includes(params.keyword) || r.roleCode.includes(params.keyword)
        )
      }
      if (params.status) {
        filtered = filtered.filter(r => r.status === params.status)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      return {
        list: filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize),
        total
      }
    }),
    findById: vi.fn(async (id: number) => mockRoles.find(r => r.id === id) || null),
    findByCode: vi.fn(async (code: string) => mockRoles.find(r => r.roleCode === code) || null),
    create: vi.fn(async (data: any) => ({ id: mockRoles.length + 1, ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })),
    update: vi.fn(async (id: number, data: any) => {
      const r = mockRoles.find(r => r.id === id)
      return r ? { ...r, ...data } : null
    }),
    remove: vi.fn(async (id: number) => mockRoles.find(r => r.id === id) ? true : false),
    findByUserId: vi.fn(async (userId: number) => {
      const roleIds = mockUserRoles[userId] || []
      return mockRoles.filter(r => roleIds.includes(r.id))
    })
  }))
}))

describe('Role Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()

    app.post('/test-login-admin', async (req, reply) => {
      const t = await app.jwt.sign({ userId: 1, username: 'admin', roles: ['admin'] })
      return { token: t }
    })

    app.post('/test-login-user', async (req, reply) => {
      const t = await app.jwt.sign({ userId: 2, username: 'user1', roles: ['user'] })
      return { token: t }
    })

    await app.register(roleRoutes, { prefix: '/api/roles' })

    const loginRes = await app.inject({
      method: 'POST',
      url: '/test-login-admin'
    })
    token = JSON.parse(loginRes.body).token
  })

  describe('GET /api/roles (role list)', () => {
    it('should return paginated role list', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/roles?pageNum=1&pageSize=10',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.list).toBeDefined()
      expect(body.total).toBe(3)
      expect(body.list.length).toBe(3)
    })

    it('should support keyword search', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/roles?keyword=admin',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.total).toBe(1)
      expect(body.list[0].roleCode).toBe('admin')
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/roles'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('Permission guard', () => {
    it('should allow access with required permission', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/roles',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          roleName: '测试角色',
          roleCode: 'test',
          status: '0'
        }
      })

      expect([200, 201]).toContain(response.statusCode)
    })
  })
})
