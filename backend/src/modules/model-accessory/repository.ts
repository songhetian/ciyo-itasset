import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { ModelAccessoryListQuery } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export class ModelAccessoryRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'modelAccessory', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: ModelAccessoryListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, modelId, accessoryId } = params
    const where: any = {}
    if (modelId !== undefined) where.modelId = modelId
    if (accessoryId !== undefined) where.accessoryId = accessoryId
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' },
      include: {
        model: { select: { id: true, name: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      }
    })
  }
}