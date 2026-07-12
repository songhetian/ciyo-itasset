import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BaseRepository } from './base-repository.js'
import { Prisma } from '@prisma/client'

// Concrete test implementation
class TestRepo extends BaseRepository<{ id: number; name: string }> {
  constructor(prisma: any, softDelete?: any) {
    super(prisma, 'device', softDelete)
  }
}

describe('lib/base-repository', () => {
  let mockPrisma: any
  let mockDelegate: any

  beforeEach(() => {
    mockDelegate = {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    }
    mockPrisma = {
      $transaction: vi.fn((ops: any[]) => Promise.all(ops)),
      device: mockDelegate,
    }
  })

  describe('findMany', () => {
    it('should return paginated result with defaults', async () => {
      mockDelegate.findMany.mockResolvedValue([{ id: 1, name: '设备A' }])
      mockDelegate.count.mockResolvedValue(1)

      const repo = new TestRepo(mockPrisma)
      const result = await repo.findMany({})

      expect(result).toEqual({
        list: [{ id: 1, name: '设备A' }],
        total: 1,
        pageNum: 1,
        pageSize: 10,
      })
      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
          skip: 0,
          take: 10,
          orderBy: { createTime: 'desc' },
        })
      )
    })

    it('should apply soft delete filter when configured', async () => {
      mockDelegate.findMany.mockResolvedValue([])
      mockDelegate.count.mockResolvedValue(0)

      const repo = new TestRepo(mockPrisma, {
        field: 'deleted',
        activeValue: false,
        removedValue: true,
      })
      await repo.findMany({ where: { name: '设备' } })

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { name: '设备', deleted: false },
        })
      )
    })

    it('should apply custom pageNum and pageSize', async () => {
      mockDelegate.findMany.mockResolvedValue([])
      mockDelegate.count.mockResolvedValue(0)

      const repo = new TestRepo(mockPrisma)
      await repo.findMany({ pageNum: 3, pageSize: 50 })

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 100, take: 50 })
      )
    })

    it('should apply custom orderBy', async () => {
      mockDelegate.findMany.mockResolvedValue([])
      mockDelegate.count.mockResolvedValue(0)

      const repo = new TestRepo(mockPrisma)
      await repo.findMany({ orderBy: { name: 'asc' } })

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { name: 'asc' } })
      )
    })

    it('should apply include', async () => {
      mockDelegate.findMany.mockResolvedValue([])
      mockDelegate.count.mockResolvedValue(0)

      const repo = new TestRepo(mockPrisma)
      const include = { category: true }
      await repo.findMany({ include })

      expect(mockDelegate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ include })
      )
    })
  })

  describe('findById', () => {
    it('should return entity when found', async () => {
      const entity = { id: 1, name: '设备A' }
      mockDelegate.findUnique.mockResolvedValue(entity)

      const repo = new TestRepo(mockPrisma)
      const result = await repo.findById(1)

      expect(result).toEqual(entity)
      expect(mockDelegate.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: undefined,
      })
    })

    it('should return null when not found', async () => {
      mockDelegate.findUnique.mockResolvedValue(null)

      const repo = new TestRepo(mockPrisma)
      const result = await repo.findById(999)

      expect(result).toBeNull()
    })

    it('should apply soft delete filter', async () => {
      mockDelegate.findUnique.mockResolvedValue(null)

      const repo = new TestRepo(mockPrisma, {
        field: 'deleted',
        activeValue: false,
        removedValue: true,
      })
      await repo.findById(1)

      expect(mockDelegate.findUnique).toHaveBeenCalledWith({
        where: { id: 1, deleted: false },
        include: undefined,
      })
    })

    it('should pass include parameter', async () => {
      mockDelegate.findUnique.mockResolvedValue(null)
      const include = { brand: true }

      const repo = new TestRepo(mockPrisma)
      await repo.findById(1, include)

      expect(mockDelegate.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include,
      })
    })
  })

  describe('create', () => {
    it('should delegate to prisma create', async () => {
      const entity = { id: 1, name: '新设备' }
      mockDelegate.create.mockResolvedValue(entity)

      const repo = new TestRepo(mockPrisma)
      const result = await repo.create({ name: '新设备' })

      expect(result).toEqual(entity)
      expect(mockDelegate.create).toHaveBeenCalledWith({
        data: { name: '新设备' },
        include: undefined,
      })
    })

    it('should pass include parameter', async () => {
      mockDelegate.create.mockResolvedValue({})
      const include = { category: true }

      const repo = new TestRepo(mockPrisma)
      await repo.create({ name: '设备' }, include)

      expect(mockDelegate.create).toHaveBeenCalledWith({
        data: { name: '设备' },
        include,
      })
    })
  })

  describe('update', () => {
    it('should return updated entity', async () => {
      const updated = { id: 1, name: '更新后' }
      mockDelegate.update.mockResolvedValue(updated)

      const repo = new TestRepo(mockPrisma)
      const result = await repo.update(1, { name: '更新后' })

      expect(result).toEqual(updated)
      expect(mockDelegate.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: '更新后' },
        include: undefined,
      })
    })

    it('should return null for P2025 (record not found)', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError('Record not found', {
        code: 'P2025',
        clientVersion: '5.0.0',
      })
      mockDelegate.update.mockRejectedValue(prismaError)

      const repo = new TestRepo(mockPrisma)
      const result = await repo.update(999, { name: '不存在' })

      expect(result).toBeNull()
    })

    it('should re-throw non-P2025 errors', async () => {
      const error = new Error('Unexpected error')
      mockDelegate.update.mockRejectedValue(error)

      const repo = new TestRepo(mockPrisma)
      await expect(repo.update(1, { name: 'test' })).rejects.toThrow('Unexpected error')
    })

    it('should pass include parameter', async () => {
      mockDelegate.update.mockResolvedValue({ id: 1 })
      const include = { brand: true }

      const repo = new TestRepo(mockPrisma)
      await repo.update(1, { name: '更新' }, include)

      expect(mockDelegate.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: '更新' },
        include,
      })
    })
  })

  describe('remove', () => {
    it('should hard delete when no soft delete configured', async () => {
      mockDelegate.delete.mockResolvedValue({ id: 1 })

      const repo = new TestRepo(mockPrisma)
      const result = await repo.remove(1)

      expect(result).toBe(true)
      expect(mockDelegate.delete).toHaveBeenCalledWith({ where: { id: 1 } })
    })

    it('should soft delete when soft delete configured', async () => {
      mockDelegate.update.mockResolvedValue({ id: 1 })

      const repo = new TestRepo(mockPrisma, {
        field: 'deleted',
        activeValue: false,
        removedValue: true,
      })
      const result = await repo.remove(1)

      expect(result).toBe(true)
      expect(mockDelegate.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { deleted: true },
      })
    })

    it('should return false for P2025 on remove', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError('Record not found', {
        code: 'P2025',
        clientVersion: '5.0.0',
      })
      mockDelegate.delete.mockRejectedValue(prismaError)

      const repo = new TestRepo(mockPrisma)
      const result = await repo.remove(999)

      expect(result).toBe(false)
    })

    it('should re-throw non-P2025 errors on remove', async () => {
      const error = new Error('Unexpected error')
      mockDelegate.delete.mockRejectedValue(error)

      const repo = new TestRepo(mockPrisma)
      await expect(repo.remove(1)).rejects.toThrow('Unexpected error')
    })
  })
})
