import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => ({
  LoginLogRepository: vi.fn().mockImplementation(() => ({
    findPage: vi.fn(async (filter: any) => ({
      list: [
        {
          id: 1,
          userName: 'admin',
          ipaddr: '127.0.0.1',
          status: '0',
          loginTime: new Date('2026-07-10T10:00:00Z'),
          msg: '登录成功'
        }
      ],
      total: 1,
      pageNum: filter.pageNum ?? 1,
      pageSize: filter.pageSize ?? 10
    })),
    clearAll: vi.fn(async () => 10)
  }))
}))

describe('LoginLog Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('GET /api/login-logs 应该分页查询登录日志', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/login-logs?pageNum=1&pageSize=10&userName=admin',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list).toHaveLength(1)
    expect(body.data.total).toBe(1)
    expect(body.data.list[0].userName).toBe('admin')
    expect(body.data.list[0].status).toBe('0')
  })

  it('DELETE /api/login-logs/clear 应该清空所有登录日志', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/login-logs/clear',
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
      url: '/api/login-logs'
    })

    expect(response.statusCode).toBe(401)
  })
})
