import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerErrorHandler } from './error-handler.js'
import { BusinessError } from '../lib/errors.js'
import { ZodError } from 'zod'

describe('plugins/error-handler', () => {
  let mockApp: any
  let setErrorHandlerFn: any
  let setNotFoundHandlerFn: any

  beforeEach(() => {
    setErrorHandlerFn = vi.fn()
    setNotFoundHandlerFn = vi.fn()
    mockApp = {
      setErrorHandler: setErrorHandlerFn,
      setNotFoundHandler: setNotFoundHandlerFn,
      log: { error: vi.fn() },
    }
  })

  it('should register error handler and not found handler', () => {
    registerErrorHandler(mockApp)
    expect(setErrorHandlerFn).toHaveBeenCalledWith(expect.any(Function))
    expect(setNotFoundHandlerFn).toHaveBeenCalledWith(expect.any(Function))
  })

  describe('error handler', () => {
    let handler: any

    beforeEach(() => {
      registerErrorHandler(mockApp)
      handler = setErrorHandlerFn.mock.calls[0][0]
    })

    it('should handle ZodError with 400', async () => {
      const zodError = new ZodError([
        { path: ['name'], message: 'Required', code: 'invalid_type' as any, expected: 'string', received: 'undefined' },
        { path: ['email'], message: 'Invalid email', code: 'invalid_string' as any, expected: 'email', received: 'abc' },
      ])
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(zodError, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(400, expect.stringContaining('name: Required'))
    })

    it('should handle BusinessError with its code', async () => {
      const err = new BusinessError(510, '特殊业务错误')
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(510, '特殊业务错误')
    })

    it('should handle Fastify error with statusCode', async () => {
      const err = { statusCode: 403, message: 'Forbidden' } as any
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(403, 'Forbidden')
    })

    it('should handle Fastify error with statusCode 405', async () => {
      const err = { statusCode: 405, message: 'Method Not Allowed' } as any
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(405, 'Method Not Allowed')
    })

    it('should handle Fastify error with statusCode 416', async () => {
      const err = { statusCode: 416, message: 'Captcha required' } as any
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(416, 'Captcha required')
    })

    it('should return 500 for unknown errors', async () => {
      const err = new Error('Something went wrong')
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(500, '系统内部异常')
    })

    it('should handle Prisma P2025 as 404', async () => {
      const { Prisma } = await import('@prisma/client')
      const err = new Prisma.PrismaClientKnownRequestError('Not found', {
        code: 'P2025',
        clientVersion: '5.0.0',
      })
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(404, '记录不存在')
    })

    it('should handle Prisma P2002 as 409', async () => {
      const { Prisma } = await import('@prisma/client')
      const err = new Prisma.PrismaClientKnownRequestError('Unique violation', {
        code: 'P2002',
        clientVersion: '5.0.0',
      })
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(409, '数据已存在，请检查唯一性字段')
    })

    it('should handle Prisma P2003 as 400', async () => {
      const { Prisma } = await import('@prisma/client')
      const err = new Prisma.PrismaClientKnownRequestError('FK violation', {
        code: 'P2003',
        clientVersion: '5.0.0',
      })
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(400, '关联数据不存在')
    })

    it('should handle Prisma P2021 as 500', async () => {
      const { Prisma } = await import('@prisma/client')
      const err = new Prisma.PrismaClientKnownRequestError('Table not exist', {
        code: 'P2021',
        clientVersion: '5.0.0',
      })
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(500, '数据库表不存在')
    })

    it('should handle unknown Prisma error as 500', async () => {
      const { Prisma } = await import('@prisma/client')
      const err = new Prisma.PrismaClientKnownRequestError('Unknown', {
        code: 'P9999',
        clientVersion: '5.0.0',
      })
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(500, '数据库操作失败')
    })

    it('should use default message for Fastify errors without message', async () => {
      const err = { statusCode: 404 } as any
      const mockReply = { fail: vi.fn().mockReturnThis() }

      await handler(err, {}, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(404, '资源不存在')
    })
  })

  describe('not found handler', () => {
    it('should return 404 with method and url', async () => {
      registerErrorHandler(mockApp)
      const notFoundHandler = setNotFoundHandlerFn.mock.calls[0][0]
      const mockReply = { fail: vi.fn().mockReturnThis() }
      const mockRequest = { method: 'GET', url: '/api/unknown' }

      await notFoundHandler(mockRequest, mockReply)
      expect(mockReply.fail).toHaveBeenCalledWith(404, '资源不存在: GET /api/unknown')
    })
  })
})
