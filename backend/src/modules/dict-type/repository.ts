import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface DictTypeListQuery {
  pageNum?: number
  pageSize?: number
  dictName?: string
  dictType?: string
  status?: string
}

export class DictTypeRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'dictType')
  }

  async findAll(params: DictTypeListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, dictName, dictType, status } = params
    const where: any = {}
    if (dictName) {
      where.dictName = { contains: dictName }
    }
    if (dictType) {
      where.dictType = { contains: dictType }
    }
    if (status !== undefined && status !== null && status !== '') {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findByDictType(dictType: string): Promise<any | null> {
    return this.delegate.findUnique({
      where: { dictType }
    })
  }
}
