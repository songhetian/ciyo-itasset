import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { JobListQuery } from './schema.js'

export class JobRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'job')
  }

  async findAll(params: JobListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, jobName, jobGroup, status } = params
    const where: any = {}
    if (jobName) {
      where.jobName = { contains: jobName }
    }
    if (jobGroup) {
      where.jobGroup = jobGroup
    }
    if (status !== undefined) {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findByNameAndGroup(jobName: string, jobGroup: string): Promise<any | null> {
    return this.delegate.findUnique({
      where: { jobName_jobGroup: { jobName, jobGroup } }
    })
  }
}
