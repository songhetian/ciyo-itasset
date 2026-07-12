import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface BrandListQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
}

export class BrandRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'brand', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: BrandListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword } = params
    const where: any = {}
    if (keyword) {
      where.name = { contains: keyword }
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }
}