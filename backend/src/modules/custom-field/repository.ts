import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface CustomFieldListQuery {
  pageNum?: number
  pageSize?: number
  formId?: number
  fieldKey?: string
  keyword?: string
}

export class CustomFieldRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'customField')
  }

  async findAll(params: CustomFieldListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, formId, fieldKey, keyword } = params
    const where: any = {}
    if (formId) {
      where.formId = formId
    }
    if (fieldKey) {
      where.fieldKey = { contains: fieldKey }
    }
    if (keyword) {
      where.OR = [
        { fieldLabel: { contains: keyword } },
        { fieldKey: { contains: keyword } }
      ]
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { fieldSort: 'asc' }
    })
  }
}
