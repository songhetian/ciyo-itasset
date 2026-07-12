import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface MsgTemplateListQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  templateType?: string
}

export class MsgTemplateRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'msgTemplate')
  }

  async findAll(params: MsgTemplateListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, templateType } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { templateName: { contains: keyword } },
        { templateCode: { contains: keyword } }
      ]
    }
    if (templateType) {
      where.templateType = templateType
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findByTemplateCode(templateCode: string): Promise<any | null> {
    return this.delegate.findUnique({
      where: { templateCode }
    })
  }
}
