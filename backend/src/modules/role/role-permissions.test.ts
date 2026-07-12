import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockRoles = [
    { id: 1, roleName: '管理员', roleKey: 'admin', status: '0', remark: null },
    { id: 2, roleName: '普通用户', roleKey: 'user', status: '0', remark: null }
  ]

  return {
    RoleRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockRoles]
        if (params.keyword) {
          const kw = params.keyword.toLowerCase()
          filtered = filtered.filter(r => r.roleName.toLowerCase().includes(kw) || r.roleKey.toLowerCase().includes(kw))
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockRoles.find(r => r.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockRoles.length + 1, ...data })),
      update: vi.fn(async (id: number, data: any) => {
        const role = mockRoles.find(r => r.id === id)
        return role ? { ...role, ...data } : null
      }),
      remove: vi.fn(async (id: number) => mockRoles.find(r => r.id === id) ? true : false),
      findByUserId: vi.fn(async () => []),
      getMenuIdsByRoleId: vi.fn(async (roleId: number) => {
        return roleId === 1 ? [1, 2, 3] : []
      }),
      getDeptIdsByRoleId: vi.fn(async (roleId: number) => {
        return roleId === 1 ? [1, 2] : []
      }),
      assignMenus: vi.fn(async (roleId: number, menuIds: number[]) => ({ roleId, menuIds })),
      assignDepts: vi.fn(async (roleId: number, deptIds: number[]) => ({ roleId, deptIds }))
    }))
  }
})

vi.mock('../auth/service.js', () => ({
  AuthService: vi.fn().mockImplementation(() => ({
    getMe: vi.fn(async () => null)
  }))
}))

describe('角色权限关联', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('查询角色菜单权限', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/roles/1/menus',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.data).toEqual([1, 2, 3])
  })

  it('查询角色部门权限', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/roles/1/depts',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.data).toEqual([1, 2])
  })

  it('分配菜单权限给角色', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/roles/1/menus',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ menuIds: [1, 2, 3, 4] })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.data).toEqual({ roleId: 1, menuIds: [1, 2, 3, 4] })
  })

  it('分配部门权限给角色', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/roles/1/depts',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ deptIds: [1, 2, 3] })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.data).toEqual({ roleId: 1, deptIds: [1, 2, 3] })
  })

  it('查询不存在角色的菜单返回空数组', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/roles/999/menus',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.data).toEqual([])
  })
})
