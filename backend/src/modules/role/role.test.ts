import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

const mockRoles = [
  { id: 1, roleName: '超级管理员', roleKey: 'admin', status: '0', remark: '拥有所有权限', createTime: '2024-01-01T00:00:00.000Z', updateTime: '2024-01-01T00:00:00.000Z' },
  { id: 2, roleName: '普通用户', roleKey: 'user', status: '0', remark: '普通用户权限', createTime: '2024-01-02T00:00:00.000Z', updateTime: '2024-01-02T00:00:00.000Z' },
  { id: 3, roleName: '访客', roleKey: 'guest', status: '1', remark: '只读权限', createTime: '2024-01-03T00:00:00.000Z', updateTime: '2024-01-03T00:00:00.000Z' }
]

const mockUserRoles: Record<number, number[]> = {
  1: [1],
  2: [2]
}

vi.mock('./repository.js', () => ({
  RoleRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: any) => {
      let filtered = [...mockRoles]
      if (params.keyword) {
        filtered = filtered.filter(r =>
          r.roleName.includes(params.keyword) || r.roleKey.includes(params.keyword)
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
    findByCode: vi.fn(async (code: string) => mockRoles.find(r => r.roleKey === code) || null),
    create: vi.fn(async (data: any) => ({ id: mockRoles.length + 1, ...data, createTime: new Date().toISOString(), updateTime: new Date().toISOString() })),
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
    // 直接签发管理员 token（测试登录端点本身受鉴权保护，不能用来换 token）
    token = app.jwt.sign({ userId: 1, username: 'admin', roles: ['admin'] })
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
      expect(body.data.list).toBeDefined()
      expect(body.data.total).toBe(3)
      expect(body.data.list.length).toBe(3)
    })

    it('should support keyword search', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/roles?keyword=admin',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].roleKey).toBe('admin')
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
          roleKey: 'test',
          status: '0'
        }
      })

      expect([200, 201]).toContain(response.statusCode)
    })
  })
})
