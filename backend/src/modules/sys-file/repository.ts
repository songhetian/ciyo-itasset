import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { SysFileListQuery } from './schema.js'

export class SysFileRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'sysFile')
  }

  async findAll(params: SysFileListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, originName, fileType, createBy } = params
    const where: any = {}
    if (originName) {
      where.originName = { contains: originName }
    }
    if (fileType) {
      where.fileType = fileType
    }
    if (createBy) {
      where.createBy = createBy
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }
}
