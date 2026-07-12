import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface ConfigListQuery {
  pageNum?: number
  pageSize?: number
  configName?: string
  configKey?: string
  configType?: string
}

export class ConfigRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'config')
  }

  async findAll(params: ConfigListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, configName, configKey, configType } = params
    const where: any = {}
    if (configName) {
      where.configName = { contains: configName }
    }
    if (configKey) {
      where.configKey = { contains: configKey }
    }
    if (configType) {
      where.configType = configType
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }
}
