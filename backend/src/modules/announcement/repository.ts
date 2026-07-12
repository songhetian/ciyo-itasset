import type { PrismaClient, Prisma } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { AnnouncementListQuery } from './schema.js'

export class AnnouncementRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'announcement', { field: 'delFlag', activeValue: '0', removedValue: '2' })
  }

  async findAll(params: AnnouncementListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, title, sendStatus, msgCategory } = params
    const where: Prisma.AnnouncementWhereInput = { delFlag: '0' }
    if (title) {
      where.title = { contains: title }
    }
    if (sendStatus !== undefined && sendStatus !== '') {
      where.sendStatus = sendStatus
    }
    if (msgCategory !== undefined && msgCategory !== '') {
      where.msgCategory = msgCategory
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }
}
