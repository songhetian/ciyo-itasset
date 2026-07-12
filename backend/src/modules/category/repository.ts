import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { CategoryListQuery, CreateCategoryInput, UpdateCategoryInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export class CategoryRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'category', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: CategoryListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, categoryType } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { code: { contains: keyword } }
      ]
    }
    if (categoryType) {
      where.categoryType = categoryType
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findTree(categoryType?: string): Promise<any[]> {
    const where: any = {}
    if (categoryType) {
      where.categoryType = categoryType
    }
    return this.delegate.findMany({
      where: this.buildWhere(where),
      orderBy: { createTime: 'asc' }
    })
  }
}
