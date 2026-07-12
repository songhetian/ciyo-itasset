import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerResult } from './result.js'

describe('plugins/result', () => {
  let mockApp: any

  beforeEach(() => {
    mockApp = {
      decorateReply: vi.fn(),
    }
  })

  it('should register ok, created, page, and fail decorators', () => {
    registerResult(mockApp)
    expect(mockApp.decorateReply).toHaveBeenCalledWith('ok', expect.any(Function))
    expect(mockApp.decorateReply).toHaveBeenCalledWith('created', expect.any(Function))
    expect(mockApp.decorateReply).toHaveBeenCalledWith('page', expect.any(Function))
    expect(mockApp.decorateReply).toHaveBeenCalledWith('fail', expect.any(Function))
  })

  describe('reply.ok', () => {
    it('should return 200 with code, msg, and data', () => {
      registerResult(mockApp)
      const okFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'ok'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      okFn.call(mockReply, { id: 1 }, 'success')

      expect(mockReply.code).toHaveBeenCalledWith(200)
      expect(mockReply.send).toHaveBeenCalledWith({
        code: 200,
        msg: 'success',
        data: { id: 1 },
      })
    })

    it('should use default msg when not provided', () => {
      registerResult(mockApp)
      const okFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'ok'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      okFn.call(mockReply, null)

      expect(mockReply.send).toHaveBeenCalledWith({
        code: 200,
        msg: 'success',
        data: null,
      })
    })
  })

  describe('reply.created', () => {
    it('should return 201 with code, msg, and data', () => {
      registerResult(mockApp)
      const createdFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'created'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      createdFn.call(mockReply, { id: 1 }, 'created')

      expect(mockReply.code).toHaveBeenCalledWith(201)
      expect(mockReply.send).toHaveBeenCalledWith({
        code: 200,
        msg: 'created',
        data: { id: 1 },
      })
    })
  })

  describe('reply.page', () => {
    it('should return 200 with paginated structure', () => {
      registerResult(mockApp)
      const pageFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'page'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      const records = [{ id: 1 }, { id: 2 }]
      pageFn.call(mockReply, records, 100, 20, 1, 'success')

      expect(mockReply.code).toHaveBeenCalledWith(200)
      expect(mockReply.send).toHaveBeenCalledWith({
        code: 200,
        msg: 'success',
        data: { records, total: 100, size: 20, current: 1 },
      })
    })

    it('should handle BigInt values', () => {
      registerResult(mockApp)
      const pageFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'page'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      pageFn.call(mockReply, [], BigInt(0), BigInt(20), BigInt(1))

      expect(mockReply.send).toHaveBeenCalledWith({
        code: 200,
        msg: 'success',
        data: { records: [], total: '0', size: '20', current: '1' },
      })
    })
  })

  describe('reply.fail', () => {
    it('should return HTTP status code matching error code for 4xx', () => {
      registerResult(mockApp)
      const failFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'fail'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      failFn.call(mockReply, 404, '资源不存在')

      expect(mockReply.code).toHaveBeenCalledWith(404)
      expect(mockReply.send).toHaveBeenCalledWith({
        code: 404,
        msg: '资源不存在',
        data: null,
      })
    })

    it('should return 500 HTTP status for code 500', () => {
      registerResult(mockApp)
      const failFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'fail'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      failFn.call(mockReply, 500, '系统异常')

      expect(mockReply.code).toHaveBeenCalledWith(500)
      expect(mockReply.send).toHaveBeenCalledWith({
        code: 500,
        msg: '系统异常',
        data: null,
      })
    })

    it('should return 500 HTTP status for non-standard codes below 400', () => {
      registerResult(mockApp)
      const failFn = mockApp.decorateReply.mock.calls.find(
        (c: any) => c[0] === 'fail'
      )[1]

      const mockReply = { code: vi.fn().mockReturnThis(), send: vi.fn().mockReturnThis() }
      failFn.call(mockReply, 200, 'unexpected')

      expect(mockReply.code).toHaveBeenCalledWith(500)
    })
  })
})
