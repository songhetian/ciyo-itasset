import { describe, it, expect, beforeAll, vi, beforeEach } from 'vitest'
import { buildApp } from '../../app.js'
import userRoutes from './routes.js'

const mockUsers = [
  { id: 1, userName: 'admin', nickName: '管理员', password: 'xxx', status: '0', deptId: 1, email: 'admin@ciyo.com', phone: '13800138000', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
  { id: 2, userName: 'user1', nickName: '普通用户1', password: 'xxx', status: '0', deptId: 1, email: 'user1@ciyo.com', phone: '13800138001', createdAt: '2024-01-02T00:00:00.000Z', updatedAt: '2024-01-02T00:00:00.000Z' },
  { id: 3, userName: 'user2', nickName: '普通用户2', password: 'xxx', status: '1', deptId: 2, email: 'user2@ciyo.com', phone: '13800138002', createdAt: '2024-01-03T00:00:00.000Z', updatedAt: '2024-01-03T00:00:00.000Z' },
  { id: 4, userName: 'zhangsan', nickName: '张三', password: 'xxx', status: '0', deptId: 1, email: 'zhangsan@ciyo.com', phone: '13900139000', createdAt: '2024-01-04T00:00:00.000Z', updatedAt: '2024-01-04T00:00:00.000Z' },
  { id: 5, userName: 'lisi', nickName: '李四', password: 'xxx', status: '0', deptId: 2, email: 'lisi@ciyo.com', phone: '13900139001', createdAt: '2024-01-05T00:00:00.000Z', updatedAt: '2024-01-05T00:00:00.000Z' }
]

vi.mock('./repository.js', () => ({
  UserRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async (params: { pageNum?: number; pageSize?: number; keyword?: string; deptId?: number; status?: string }) => {
      let filtered = [...mockUsers]
      if (params.keyword) {
        const kw = params.keyword.toLowerCase()
        filtered = filtered.filter(u =>
          u.userName.toLowerCase().includes(kw) || u.nickName.toLowerCase().includes(kw)
        )
      }
      if (params.deptId !== undefined) {
        filtered = filtered.filter(u => u.deptId === params.deptId)
      }
      if (params.status !== undefined && params.status !== null) {
        filtered = filtered.filter(u => u.status === params.status)
      }
      const total = filtered.length
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      const start = (pageNum - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)
      return { list, total }
    }),
    findById: vi.fn(async (id: number) => mockUsers.find(u => u.id === id) || null),
    findByUsername: vi.fn(async (userName: string) => mockUsers.find(u => u.userName === userName) || null),
    create: vi.fn(async (data: any) => ({ id: mockUsers.length + 1, ...data })),
    update: vi.fn(async (id: number, data: any) => mockUsers.find(u => u.id === id) ? { ...mockUsers.find(u => u.id === id), ...data } : null),
    remove: vi.fn(async (id: number) => mockUsers.find(u => u.id === id) ? true : false)
  }))
}))

vi.mock('../auth/service.js', () => ({
  AuthService: vi.fn().mockImplementation(() => ({
    getMe: vi.fn(async (userId: number) => mockUsers.find(u => u.id === userId) || null)
  }))
}))

describe('User Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()

    app.post('/test-login', async (req, reply) => {
      const t = await app.jwt.sign({ userId: 1, username: 'admin' })
      return { token: t }
    })

    app.post('/test-login-dept', async () => {
      const t = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })
      return { token: t }
    })

    const loginRes = await app.inject({
      method: 'POST',
      url: '/test-login'
    })
    token = JSON.parse(loginRes.body).token
  })

  describe('GET /api/users (paginated list)', () => {
    it('should return paginated user list with valid token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/users?pageNum=1&pageSize=2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('list')
      expect(body.data).toHaveProperty('total', 5)
      expect(body.data).toHaveProperty('pageNum', 1)
      expect(body.data).toHaveProperty('pageSize', 2)
      expect(body.data.list).toHaveLength(2)
      expect(body.data.list[0]).toHaveProperty('id')
      expect(body.data.list[0]).toHaveProperty('userName')
      expect(body.data.list[0]).not.toHaveProperty('password')
    })

    it('should support keyword search by userName or nickName', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/users?keyword=张三',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(1)
      expect(body.data.list[0].userName).toBe('zhangsan')
    })

    it('should return 401 when no token provided', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/users'
      })

      expect(response.statusCode).toBe(401)
    })

    it('should filter by deptId for non-admin user with dataScope', async () => {
      const deptToken = await app.jwt.sign({ userId: 2, username: 'user', deptId: 1, dataScope: '3' })

      const response = await app.inject({
        method: 'GET',
        url: '/api/users',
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
        url: '/api/users?deptId=2',
        headers: { Authorization: `Bearer ${deptToken}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.total).toBe(2)
    })
  })

  describe('GET /api/users/:id (user detail)', () => {
    it('should return user detail by id', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/users/1',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.id).toBe(1)
      expect(body.data.userName).toBe('admin')
      expect(body).not.toHaveProperty('password')
    })

    it('should return 404 when user not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/users/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/users/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('POST /api/users (create user)', () => {
    it('should create a new user', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/users',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          userName: 'newuser',
          nickName: '新用户',
          password: 'password123',
          email: 'newuser@ciyo.com',
          phone: '13900001111',
          status: '0'
        }
      })

      expect(response.statusCode).toBe(201)
      const body = JSON.parse(response.body)
      expect(body.data.userName).toBe('newuser')
      expect(body.data.nickName).toBe('新用户')
      expect(body).not.toHaveProperty('password')
    })

    it('should return 400 when validation fails', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/users',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          userName: 'a',
          nickName: '',
          password: '123'
        }
      })

      expect(response.statusCode).toBe(400)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/users',
        payload: {
          userName: 'test',
          nickName: '测试',
          password: 'password123'
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('PUT /api/users/:id (update user)', () => {
    it('should update user info', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/users/1',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          nickName: '超级管理员',
          email: 'superadmin@ciyo.com'
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.nickName).toBe('超级管理员')
      expect(body.data.email).toBe('superadmin@ciyo.com')
    })

    it('should return 404 when user not found', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/users/999',
        headers: { Authorization: `Bearer ${token}` },
        payload: {
          nickName: '不存在的用户'
        }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/api/users/1',
        payload: {
          nickName: '测试'
        }
      })

      expect(response.statusCode).toBe(401)
    })
  })

  describe('DELETE /api/users/:id (delete user)', () => {
    it('should delete user successfully', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/users/2',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data.success).toBe(true)
    })

    it('should return 404 when user not found', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/users/999',
        headers: { Authorization: `Bearer ${token}` }
      })

      expect(response.statusCode).toBe(404)
    })

    it('should return 401 when no token', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/users/1'
      })

      expect(response.statusCode).toBe(401)
    })
  })
})
