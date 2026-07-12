import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface DictDataListQuery {
  pageNum?: number
  pageSize?: number
  dictType?: string
  dictLabel?: string
  status?: string
}

export class DictDataRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'dictData')
  }

  async findAll(params: DictDataListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, dictType, dictLabel, status } = params
    const where: any = {}
    if (dictType) {
      where.dictType = { contains: dictType }
    }
    if (dictLabel) {
      where.dictLabel = { contains: dictLabel }
    }
    if (status !== undefined && status !== null && status !== '') {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { dictSort: 'asc' }
    })
  }

  async findByDictType(dictType: string): Promise<any[]> {
    return this.delegate.findMany({
      where: { dictType, status: '0' },
      orderBy: { dictSort: 'asc' }
    })
  }
}
