import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { OperLogListQuery } from './schema.js'

export class OperLogRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'operLog')
  }

  async findPage(params: OperLogListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, title, operName, businessType, status } = params
    const where: any = {}
    if (title !== undefined && title !== '') where.title = { contains: title }
    if (operName !== undefined && operName !== '') where.operName = { contains: operName }
    if (businessType !== undefined) where.businessType = businessType
    if (status !== undefined) where.status = status
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { operTime: 'desc' }
    })
  }

  async clearAll(): Promise<number> {
    const result = await this.delegate.deleteMany({})
    return result.count
  }
}
