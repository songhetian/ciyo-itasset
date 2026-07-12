import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../app.js'

// 用 role 模块测试审计字段注入（因为 role 模块使用标准 crud-routes）
const mockCreate = vi.fn(async (data: any) => ({ id: 3, ...data }))
const mockUpdate = vi.fn(async (id: number, data: any) => ({ id, roleName: '管理员', roleKey: 'admin', status: '0', remark: null, ...data }))

vi.mock('../modules/role/repository.js', () => {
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
      create: mockCreate,
      update: mockUpdate,
      remove: vi.fn(async (id: number) => mockRoles.find(r => r.id === id) ? true : false)
    }))
  }
})

vi.mock('../modules/auth/service.js', () => ({
  AuthService: vi.fn().mockImplementation(() => ({
    getMe: vi.fn(async () => null)
  }))
}))

describe('审计字段注入', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 42, username: 'audit_tester' })
    token = t
  })

  it('创建时自动注入 createBy 为当前用户 ID', async () => {
    mockCreate.mockClear()
    const response = await app.inject({
      method: 'POST',
      url: '/api/roles',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleName: '测试角色', roleKey: 'test_role' })
    })

    expect(response.statusCode).toBe(201)
    // 验证传给 repository.create 的第一个参数包含 createBy
    const createCall = mockCreate.mock.calls[0]
    expect(createCall[0]).toMatchObject({ createBy: 42, roleName: '测试角色', roleKey: 'test_role' })
  })

  it('更新时自动注入 updateBy 为当前用户 ID', async () => {
    mockUpdate.mockClear()
    const response = await app.inject({
      method: 'PUT',
      url: '/api/roles/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleName: '更新后角色' })
    })

    expect(response.statusCode).toBe(200)
    // 验证传给 repository.update 的第二个参数包含 updateBy
    const updateCall = mockUpdate.mock.calls[0]
    expect(updateCall[0]).toBe(1)
    expect(updateCall[1]).toMatchObject({ updateBy: 42, roleName: '更新后角色' })
  })
})
