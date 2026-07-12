import { describe, it, expect, vi, beforeEach } from 'vitest'
import { withTransaction } from './transaction.js'

vi.mock('./prisma.js', () => ({
  prisma: {
    $transaction: vi.fn(),
  },
}))

describe('lib/transaction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should delegate to prisma.$transaction and return the result', async () => {
    const { prisma } = await import('./prisma.js')
    const expectedResult = { id: 1, name: 'test' }
    vi.mocked(prisma.$transaction).mockResolvedValue(expectedResult as any)

    const txFn = vi.fn().mockResolvedValue(expectedResult)
    const result = await withTransaction(txFn)

    expect(prisma.$transaction).toHaveBeenCalledWith(txFn)
    expect(result).toEqual(expectedResult)
  })

  it('should propagate errors from prisma.$transaction', async () => {
    const { prisma } = await import('./prisma.js')
    const error = new Error('Transaction failed')
    vi.mocked(prisma.$transaction).mockRejectedValue(error)

    await expect(withTransaction(vi.fn())).rejects.toThrow('Transaction failed')
  })

  it('should handle multiple operations within transaction callback', async () => {
    const { prisma } = await import('./prisma.js')
    const mockTx = {
      fault: { create: vi.fn().mockResolvedValue({ id: 1 }) },
      device: { update: vi.fn().mockResolvedValue({ id: 2, assetsStatus: 'repairing' }) },
    }

    vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) => {
      return fn(mockTx)
    })

    const result = await withTransaction(async (tx: any) => {
      await tx.fault.create({ data: { title: '测试故障' } })
      await tx.device.update({ where: { id: 2 }, data: { assetsStatus: 'repairing' } })
      return 'done'
    })

    expect(result).toBe('done')
    expect(mockTx.fault.create).toHaveBeenCalled()
    expect(mockTx.device.update).toHaveBeenCalled()
  })
})
