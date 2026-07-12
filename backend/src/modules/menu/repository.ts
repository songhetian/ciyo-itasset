import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { MenuListQuery, CreateMenuInput, UpdateMenuInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export class MenuRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'menu')
  }

  async findAll(params: MenuListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, status } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { menuName: { contains: keyword } },
        { path: { contains: keyword } },
        { perms: { contains: keyword } }
      ]
    }
    if (status !== undefined && status !== null && status !== '') {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { orderNum: 'asc' }
    })
  }

  async findAllForTree(): Promise<any[]> {
    return this.delegate.findMany({
      orderBy: [{ parentId: 'asc' }, { orderNum: 'asc' }]
    })
  }
}
