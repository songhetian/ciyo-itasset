import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { AccessoryBrandListQuery } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export class AccessoryBrandRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'accessoryBrand', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: AccessoryBrandListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, accessoryId, brandId } = params
    const where: any = {}
    if (accessoryId !== undefined) where.accessoryId = accessoryId
    if (brandId !== undefined) where.brandId = brandId
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' },
      include: {
        accessory: { select: { id: true, name: true } },
        brand: { select: { id: true, name: true } }
      }
    })
  }
}