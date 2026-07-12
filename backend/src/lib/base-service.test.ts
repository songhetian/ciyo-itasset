import { describe, it, expect, vi } from 'vitest'
import { BaseService } from './base-service.js'
import type { BaseRepository, PaginatedResult } from './base-repository.js'

// Concrete test implementation of BaseService
class TestEntity {
  id: number
  name: string
  constructor(id: number, name: string) {
    this.id = id
    this.name = name
  }
}

interface TestDTO {
  id: number
  displayName: string
}

class TestService extends BaseService<TestEntity, TestDTO> {
  mapToDTO(entity: TestEntity): TestDTO {
    return { id: entity.id, displayName: `DTO:${entity.name}` }
  }

  async getList(query: Record<string, unknown>): Promise<any> {
    return this.paginate(
      query as { pageNum: number; pageSize: number },
      (p) => this.repository.findMany({ pageNum: p.pageNum, pageSize: p.pageSize })
    )
  }
}

describe('lib/base-service', () => {
  describe('getById', () => {
    it('should return DTO when entity exists', async () => {
      const mockRepo = {
        findById: vi.fn().mockResolvedValue(new TestEntity(1, '设备A'))
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.getById(1)

      expect(result).toEqual({ id: 1, displayName: 'DTO:设备A' })
      expect(mockRepo.findById).toHaveBeenCalledWith(1, undefined)
    })

    it('should return null when entity does not exist', async () => {
      const mockRepo = {
        findById: vi.fn().mockResolvedValue(null)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.getById(999)

      expect(result).toBeNull()
    })

    it('should pass include parameter to repository', async () => {
      const mockRepo = {
        findById: vi.fn().mockResolvedValue(new TestEntity(1, '设备A'))
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const include = { category: true }
      await service.getById(1, include)

      expect(mockRepo.findById).toHaveBeenCalledWith(1, include)
    })
  })

  describe('create', () => {
    it('should return DTO after creating entity', async () => {
      const newEntity = new TestEntity(10, '新设备')
      const mockRepo = {
        create: vi.fn().mockResolvedValue(newEntity)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.create({ name: '新设备' })

      expect(result).toEqual({ id: 10, displayName: 'DTO:新设备' })
      expect(mockRepo.create).toHaveBeenCalledWith({ name: '新设备' })
    })
  })

  describe('update', () => {
    it('should return DTO when entity is updated', async () => {
      const updatedEntity = new TestEntity(1, '更新设备')
      const mockRepo = {
        update: vi.fn().mockResolvedValue(updatedEntity)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.update(1, { name: '更新设备' })

      expect(result).toEqual({ id: 1, displayName: 'DTO:更新设备' })
      expect(mockRepo.update).toHaveBeenCalledWith(1, { name: '更新设备' })
    })

    it('should return null when entity not found for update', async () => {
      const mockRepo = {
        update: vi.fn().mockResolvedValue(null)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.update(999, { name: '不存在' })

      expect(result).toBeNull()
    })
  })

  describe('remove', () => {
    it('should return true when removal succeeds', async () => {
      const mockRepo = {
        remove: vi.fn().mockResolvedValue(true)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.remove(1)

      expect(result).toBe(true)
      expect(mockRepo.remove).toHaveBeenCalledWith(1)
    })

    it('should return false when removal fails', async () => {
      const mockRepo = {
        remove: vi.fn().mockResolvedValue(false)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.remove(999)

      expect(result).toBe(false)
    })
  })

  describe('paginate', () => {
    it('should map entities to DTOs and return paginated response', async () => {
      const mockRepo = {
        findById: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
        findMany: vi.fn().mockResolvedValue({
          list: [new TestEntity(1, '设备A'), new TestEntity(2, '设备B')],
          total: 2,
          pageNum: 1,
          pageSize: 20,
        } as PaginatedResult<TestEntity>)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.getList({ pageNum: 1, pageSize: 20 })

      expect(result).toEqual({
        list: [
          { id: 1, displayName: 'DTO:设备A' },
          { id: 2, displayName: 'DTO:设备B' },
        ],
        total: 2,
        pageNum: 1,
        pageSize: 20,
      })
    })

    it('should handle empty list', async () => {
      const mockRepo = {
        findById: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
        findMany: vi.fn().mockResolvedValue({
          list: [],
          total: 0,
          pageNum: 1,
          pageSize: 20,
        } as PaginatedResult<TestEntity>)
      } as unknown as BaseRepository<TestEntity>

      const service = new TestService(mockRepo)
      const result = await service.getList({ pageNum: 1, pageSize: 20 })

      expect(result.list).toEqual([])
      expect(result.total).toBe(0)
    })
  })
})
