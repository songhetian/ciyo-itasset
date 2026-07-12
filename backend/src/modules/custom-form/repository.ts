import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface CustomFormListQuery {
  pageNum?: number
  pageSize?: number
  formType?: string
  formCode?: string
  keyword?: string
}

export class CustomFormRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'customForm')
  }

  async findAll(params: CustomFormListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, formType, formCode, keyword } = params
    const where: any = {}
    if (formType) {
      where.formType = formType
    }
    if (formCode) {
      where.formCode = { contains: formCode }
    }
    if (keyword) {
      where.OR = [
        { formName: { contains: keyword } },
        { formCode: { contains: keyword } }
      ]
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }
}
