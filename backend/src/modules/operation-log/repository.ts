import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { OperationLogListQuery } from './schema.js'

export class OperationLogRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'operationLog', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findPage(params: OperationLogListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, operatorId, operationType, entityType, entityId, startTime, endTime } = params
    const where: any = {}
    if (operatorId !== undefined) where.operatorId = operatorId
    if (operationType !== undefined && operationType !== '') where.operationType = operationType
    if (entityType !== undefined && entityType !== '') where.entityType = entityType
    if (entityId !== undefined) where.entityId = entityId
    if (startTime || endTime) {
      where.operationTime = {}
      if (startTime) where.operationTime.gte = new Date(startTime)
      if (endTime) where.operationTime.lte = new Date(endTime)
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { operationTime: 'desc' }
    })
  }

  async findAllForExport(params: OperationLogListQuery): Promise<any[]> {
    const { operatorId, operationType, entityType, entityId, startTime, endTime } = params
    const where: any = { deleted: false }
    if (operatorId !== undefined) where.operatorId = operatorId
    if (operationType !== undefined && operationType !== '') where.operationType = operationType
    if (entityType !== undefined && entityType !== '') where.entityType = entityType
    if (entityId !== undefined) where.entityId = entityId
    if (startTime || endTime) {
      where.operationTime = {}
      if (startTime) where.operationTime.gte = new Date(startTime)
      if (endTime) where.operationTime.lte = new Date(endTime)
    }
    return this.delegate.findMany({
      where,
      orderBy: { operationTime: 'desc' }
    })
  }
}
