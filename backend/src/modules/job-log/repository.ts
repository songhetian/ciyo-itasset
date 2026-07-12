import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { JobLogListQuery } from './schema.js'

export class JobLogRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'jobLog')
  }

  async findAll(params: JobLogListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, jobName, status } = params
    const where: any = {}
    if (jobName) {
      where.jobName = { contains: jobName }
    }
    if (status) {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async clear(): Promise<number> {
    const result = await this.delegate.deleteMany({})
    return result.count
  }
}
