import { describe, it, expect, vi } from 'vitest'
import { structuredLog } from './logger.js'

describe('lib/logger', () => {
  it('should call logger.info with structured fields', () => {
    const mockLogger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    structuredLog(mockLogger as any, 'info', 'device', 'create', '设备创建成功', { deviceId: 1 })
    expect(mockLogger.info).toHaveBeenCalledWith({
      module: 'device',
      action: 'create',
      message: '设备创建成功',
      deviceId: 1,
    })
  })

  it('should call logger.warn with structured fields', () => {
    const mockLogger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    structuredLog(mockLogger as any, 'warn', 'accessory', 'low-stock', '库存不足', { quantity: 2, minQuantity: 5 })
    expect(mockLogger.warn).toHaveBeenCalledWith({
      module: 'accessory',
      action: 'low-stock',
      message: '库存不足',
      quantity: 2,
      minQuantity: 5,
    })
  })

  it('should call logger.error with structured fields', () => {
    const mockLogger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    structuredLog(mockLogger as any, 'error', 'prisma', 'query-failed', '数据库查询失败', { code: 'P2025' })
    expect(mockLogger.error).toHaveBeenCalledWith({
      module: 'prisma',
      action: 'query-failed',
      message: '数据库查询失败',
      code: 'P2025',
    })
  })

  it('should work without meta parameter', () => {
    const mockLogger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    structuredLog(mockLogger as any, 'info', 'auth', 'login', '用户登录')
    expect(mockLogger.info).toHaveBeenCalledWith({
      module: 'auth',
      action: 'login',
      message: '用户登录',
    })
  })
})
