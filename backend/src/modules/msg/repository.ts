import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface MsgListQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  type?: string
  sendStatus?: string
}

export class MsgRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'msg')
  }

  async findAll(params: MsgListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, type, sendStatus } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { content: { contains: keyword } },
        { receiver: { contains: keyword } }
      ]
    }
    if (type) {
      where.type = type
    }
    if (sendStatus) {
      where.sendStatus = sendStatus
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }
}
