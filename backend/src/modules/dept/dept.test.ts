import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockDepts = [
    { id: 1, parentId: 0, ancestors: '0', deptName: '总公司', orderNum: 0, leader: '张总', phone: '13800000001', email: 'ceo@example.com', status: '0' },
    { id: 2, parentId: 1, ancestors: '0,1', deptName: '技术部', orderNum: 1, leader: '李经理', phone: '13800000002', email: 'tech@example.com', status: '0' },
    { id: 3, parentId: 1, ancestors: '0,1', deptName: '财务部', orderNum: 2, leader: '王经理', phone: '13800000003', email: 'finance@example.com', status: '0' },
    { id: 4, parentId: 2, ancestors: '0,1,2', deptName: '前端组', orderNum: 1, leader: '赵组长', phone: '13800000004', email: 'fe@example.com', status: '0' }
  ]

  return {
    DeptRepository: vi.fn().mockImplementation(() => ({
      findTree: vi.fn(async () => mockDepts),
      findById: vi.fn(async (id: number) => mockDepts.find(d => d.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockDepts.length + 1, ...data })),
      update: vi.fn(async (id: number, data: any) => {
        const dept = mockDepts.find(d => d.id === id)
        return dept ? { ...dept, ...data } : null
      }),
      remove: vi.fn(async (id: number) => mockDepts.find(d => d.id === id) ? true : false)
    }))
  }
})

vi.mock('../auth/service.js', () => ({
  AuthService: vi.fn().mockImplementation(() => ({
    getMe: vi.fn(async () => null)
  }))
}))

describe('部门管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取部门树形列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/depts',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(Array.isArray(body.data)).toBe(true)
    expect(body.data.length).toBeGreaterThan(0)
  })

  it('创建部门', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/depts',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ deptName: '测试部门', parentId: 0, orderNum: 0, status: '0' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.deptName).toBe('测试部门')
  })

  it('更新部门', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/depts/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ deptName: '更新后部门' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除部门', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/depts/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
