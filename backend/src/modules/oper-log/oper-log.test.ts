import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => ({
  OperLogRepository: vi.fn().mockImplementation(() => ({
    findPage: vi.fn(async (filter: any) => ({
      list: [
        {
          id: 1,
          title: '用户管理',
          businessType: 0,
          method: 'com.ciyo.controller.UserController.list()',
          requestMethod: 'GET',
          operatorType: 0,
          operName: 'admin',
          deptName: '研发部',
          operUrl: '/api/users',
          operIp: '127.0.0.1',
          operLocation: '内网IP',
          operParam: '{}',
          jsonResult: '{"code":200}',
          status: 0,
          errorMsg: '',
          operTime: new Date('2026-07-10T10:00:00Z')
        }
      ],
      total: 1,
      pageNum: filter.pageNum ?? 1,
      pageSize: filter.pageSize ?? 10
    })),
    findById: vi.fn(async (id: number) => ({
      id,
      title: '用户管理',
      businessType: 0,
      method: 'com.ciyo.controller.UserController.list()',
      requestMethod: 'GET',
      operatorType: 0,
      operName: 'admin',
      deptName: '研发部',
      operUrl: '/api/users',
      operIp: '127.0.0.1',
      operLocation: '内网IP',
      operParam: '{}',
      jsonResult: '{"code":200}',
      status: 0,
      errorMsg: '',
      operTime: new Date('2026-07-10T10:00:00Z')
    })),
    remove: vi.fn(async (_id: number) => true),
    clearAll: vi.fn(async () => 10)
  }))
}))

describe('OperLog Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('GET /api/oper-logs 应该分页查询操作日志', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/oper-logs?pageNum=1&pageSize=10&operName=admin',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list).toHaveLength(1)
    expect(body.data.total).toBe(1)
    expect(body.data.list[0].operName).toBe('admin')
    expect(body.data.list[0].title).toBe('用户管理')
  })

  it('GET /api/oper-logs/:id 应该返回日志详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/oper-logs/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.id).toBe(1)
    expect(body.data.operName).toBe('admin')
    expect(body.data.operUrl).toBe('/api/users')
  })

  it('DELETE /api/oper-logs/:id 应该删除单条日志', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/oper-logs/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('DELETE /api/oper-logs/clear 应该清空所有日志', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/oper-logs/clear',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.count).toBe(10)
  })

  it('未认证应该返回401', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/oper-logs'
    })

    expect(response.statusCode).toBe(401)
  })
})
