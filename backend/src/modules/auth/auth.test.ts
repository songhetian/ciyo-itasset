import { describe, it, expect, beforeAll, vi, beforeEach } from 'vitest'
import { buildApp } from '../../app.js'
import authRoutes from './routes.js'

// Mock UserRepository to avoid database dependency
vi.mock('../user/repository.js', () => {
  const mockUsers = [
    { id: 1, userName: 'admin', nickName: '管理员', password: 'hashed-123456', status: '0', email: 'admin@ciyo.com', phone: '13800138000' }
  ]
  return {
    UserRepository: vi.fn().mockImplementation(() => ({
      findByUsername: vi.fn(async (username: string) => {
        return mockUsers.find(u => u.userName === username) || null
      }),
      findById: vi.fn(async (id: number) => {
        return mockUsers.find(u => u.id === id) || null
      })
    }))
  }
})

// Mock bcrypt
vi.mock('bcryptjs', () => ({
  default: {
    compare: vi.fn(async (password: string, hash: string) => {
      return password === '123456' && hash === 'hashed-123456'
    })
  },
  compare: vi.fn(async (password: string, hash: string) => {
    return password === '123456' && hash === 'hashed-123456'
  })
}))

describe('Auth Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>

  beforeAll(async () => {
    app = await buildApp()
  })

  describe('POST /api/auth/login', () => {
    it('should return JWT token when login with valid credentials', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username: 'admin',
          password: '123456'
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('token')
      expect(typeof body.data.token).toBe('string')
      expect(body.data.token.length).toBeGreaterThan(0)
    })

    it('should return 401 when password is invalid', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username: 'admin',
          password: 'wrong-password'
        }
      })

      expect(response.statusCode).toBe(401)
      const body = JSON.parse(response.body)
      expect(body.msg).toBeTruthy()
    })

    it('should return 401 when user does not exist', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username: 'nonexistent',
          password: '123456'
        }
      })

      expect(response.statusCode).toBe(401)
      const body = JSON.parse(response.body)
      expect(body.msg).toBeTruthy()
    })

    it('should return 400 with Chinese error message when username is empty', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username: '',
          password: '123456'
        }
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.msg).toContain('用户名不能为空')
    })
  })

  describe('GET /api/auth/me (protected route)', () => {
    let validToken: string

    beforeEach(async () => {
      const loginResponse = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { username: 'admin', password: '123456' }
      })
      validToken = JSON.parse(loginResponse.body).data.token
    })

    it('should return user info when valid token is provided', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/auth/me',
        headers: {
          Authorization: `Bearer ${validToken}`
        }
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.data).toHaveProperty('id', 1)
      expect(body.data).toHaveProperty('userName', 'admin')
      expect(body.data).toHaveProperty('nickName', '管理员')
      expect(body).not.toHaveProperty('password')
    })

    it('should return 401 when no token is provided', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/auth/me'
      })

      expect(response.statusCode).toBe(401)
      const body = JSON.parse(response.body)
      expect(body.msg).toBeTruthy()
    })

    it('should return 401 when token is invalid', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/auth/me',
        headers: {
          Authorization: 'Bearer invalid-token'
        }
      })

      expect(response.statusCode).toBe(401)
      const body = JSON.parse(response.body)
      expect(body.msg).toBeTruthy()
    })
  })
})
