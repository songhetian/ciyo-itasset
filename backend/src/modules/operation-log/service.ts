import type {
  CreateOperationLogInput,
  OperationLogListQuery,
  OperationLogListResponse,
  OperationLogResponse
} from './schema.js'
import type { OperationLogRepository } from './repository.js'

export class OperationLogService {
  constructor(private repository: OperationLogRepository) {}

  async record(
    data: CreateOperationLogInput,
    context: { operatorId: number; operatorName: string; ipAddress?: string }
  ): Promise<OperationLogResponse> {
    const log = await this.repository.create({
      operationType: data.operationType,
      entityType: data.entityType,
      entityId: data.entityId ?? null,
      beforeData: data.beforeData !== undefined && data.beforeData !== null ? JSON.stringify(data.beforeData) : null,
      afterData: data.afterData !== undefined && data.afterData !== null ? JSON.stringify(data.afterData) : null,
      ipAddress: data.ipAddress ?? context.ipAddress ?? null,
      operatorId: context.operatorId,
      operatorName: context.operatorName
    })
    return this.mapToDTO(log)
  }

  async list(params: OperationLogListQuery): Promise<OperationLogListResponse> {
    const { pageNum = 1, pageSize = 10 } = params
    const result = await this.repository.findPage({ ...params, pageNum, pageSize })
    return {
      list: result.list.map((item: any) => this.mapToDTO(item)),
      total: result.total,
      pageNum,
      pageSize
    }
  }

  async getById(id: number): Promise<OperationLogResponse | null> {
    const log = await this.repository.findById(id)
    if (!log) return null
    return this.mapToDTO(log)
  }

  mapToDTO(log: any): OperationLogResponse {
    return {
      id: log.id,
      operatorId: log.operatorId ?? null,
      operatorName: log.operatorName,
      operationTime: log.operationTime,
      operationType: log.operationType,
      entityType: log.entityType,
      entityId: log.entityId ?? null,
      beforeData: log.beforeData ?? null,
      afterData: log.afterData ?? null,
      ipAddress: log.ipAddress ?? null
    }
  }
}
