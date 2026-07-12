import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerAuth } from './auth.js'

// We need to test the isPublic function behavior indirectly through the auth hook
// Since isPublic is not exported, we test it through the hook registration

describe('plugins/auth', () => {
  let mockApp: any
  let addHookFn: any

  beforeEach(() => {
    addHookFn = vi.fn()
    mockApp = {
      addHook: addHookFn,
    }
  })

  it('should register a preHandler hook', () => {
    registerAuth(mockApp)
    expect(addHookFn).toHaveBeenCalledWith('preHandler', expect.any(Function))
  })

  it('should skip JWT verification for public paths', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = { url: '/health' }
    const mockReply = { fail: vi.fn() }

    // isPublic returns true, should skip jwtVerify
    await hook(mockRequest, mockReply)
    expect(mockReply.fail).not.toHaveBeenCalled()
  })

  it('should skip JWT verification for /api/auth/login', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = { url: '/api/auth/login', jwtVerify: vi.fn() }
    const mockReply = { fail: vi.fn() }

    await hook(mockRequest, mockReply)
    expect(mockRequest.jwtVerify).not.toHaveBeenCalled()
  })

  it('should skip JWT verification for /test-login', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = { url: '/test-login', jwtVerify: vi.fn() }
    const mockReply = { fail: vi.fn() }

    await hook(mockRequest, mockReply)
    expect(mockRequest.jwtVerify).not.toHaveBeenCalled()
  })

  it('should skip JWT verification for public path sub-paths', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = { url: '/api/auth/login/callback', jwtVerify: vi.fn() }
    const mockReply = { fail: vi.fn() }

    await hook(mockRequest, mockReply)
    expect(mockRequest.jwtVerify).not.toHaveBeenCalled()
  })

  it('should skip JWT verification for public path with query params', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = { url: '/health?detail=true', jwtVerify: vi.fn() }
    const mockReply = { fail: vi.fn() }

    await hook(mockRequest, mockReply)
    expect(mockRequest.jwtVerify).not.toHaveBeenCalled()
  })

  it('should attempt JWT verification for non-public paths', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = {
      url: '/api/devices',
      jwtVerify: vi.fn().mockResolvedValue(undefined),
    }
    const mockReply = { fail: vi.fn() }

    await hook(mockRequest, mockReply)
    expect(mockRequest.jwtVerify).toHaveBeenCalled()
    expect(mockReply.fail).not.toHaveBeenCalled()
  })

  it('should return 401 when JWT verification fails', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = {
      url: '/api/devices',
      jwtVerify: vi.fn().mockRejectedValue(new Error('Invalid token')),
    }
    const mockReply = { fail: vi.fn() }

    await hook(mockRequest, mockReply)
    expect(mockReply.fail).toHaveBeenCalledWith(401, '未登录或登录已过期')
  })

  it('should skip JWT verification for /api/auth/register', async () => {
    registerAuth(mockApp)
    const hook = addHookFn.mock.calls[0][1]

    const mockRequest = { url: '/api/auth/register', jwtVerify: vi.fn() }
    const mockReply = { fail: vi.fn() }

    await hook(mockRequest, mockReply)
    expect(mockRequest.jwtVerify).not.toHaveBeenCalled()
  })
})
