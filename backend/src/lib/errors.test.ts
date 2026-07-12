import { describe, it, expect } from 'vitest'
import { BusinessError, bizFail, bizSpecialFail, unauthorized, forbidden, notFound } from './errors.js'

describe('lib/errors', () => {
  describe('BusinessError', () => {
    it('should create error with code 500 and message', () => {
      const err = new BusinessError(500, '操作失败')
      expect(err).toBeInstanceOf(Error)
      expect(err).toBeInstanceOf(BusinessError)
      expect(err.name).toBe('BusinessError')
      expect(err.code).toBe(500)
      expect(err.message).toBe('操作失败')
    })

    it('should create error with code 510', () => {
      const err = new BusinessError(510, '特殊失败')
      expect(err.code).toBe(510)
      expect(err.message).toBe('特殊失败')
    })

    it('should create error with code 401', () => {
      const err = new BusinessError(401, '未登录')
      expect(err.code).toBe(401)
    })

    it('should create error with code 403', () => {
      const err = new BusinessError(403, '权限不足')
      expect(err.code).toBe(403)
    })

    it('should create error with code 404', () => {
      const err = new BusinessError(404, '资源不存在')
      expect(err.code).toBe(404)
    })
  })

  describe('bizFail', () => {
    it('should create BusinessError with code 500', () => {
      const err = bizFail('业务操作失败')
      expect(err).toBeInstanceOf(BusinessError)
      expect(err.code).toBe(500)
      expect(err.message).toBe('业务操作失败')
    })
  })

  describe('bizSpecialFail', () => {
    it('should create BusinessError with code 510', () => {
      const err = bizSpecialFail('需要特殊处理')
      expect(err).toBeInstanceOf(BusinessError)
      expect(err.code).toBe(510)
      expect(err.message).toBe('需要特殊处理')
    })
  })

  describe('unauthorized', () => {
    it('should create BusinessError with code 401 and default message', () => {
      const err = unauthorized()
      expect(err.code).toBe(401)
      expect(err.message).toBe('未登录或登录已过期')
    })

    it('should accept custom message', () => {
      const err = unauthorized('token已失效')
      expect(err.code).toBe(401)
      expect(err.message).toBe('token已失效')
    })
  })

  describe('forbidden', () => {
    it('should create BusinessError with code 403 and default message', () => {
      const err = forbidden()
      expect(err.code).toBe(403)
      expect(err.message).toBe('权限不足')
    })

    it('should accept custom message', () => {
      const err = forbidden('无权访问该资源')
      expect(err.code).toBe(403)
      expect(err.message).toBe('无权访问该资源')
    })
  })

  describe('notFound', () => {
    it('should create BusinessError with code 404 and default message', () => {
      const err = notFound()
      expect(err.code).toBe(404)
      expect(err.message).toBe('资源不存在')
    })

    it('should accept custom message', () => {
      const err = notFound('设备不存在')
      expect(err.code).toBe(404)
      expect(err.message).toBe('设备不存在')
    })
  })
})
