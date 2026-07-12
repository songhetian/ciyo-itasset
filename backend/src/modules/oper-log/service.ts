import type {
  OperLogListQuery,
  OperLogListResponse,
  OperLogResponse
} from './schema.js'
import type { OperLogRepository } from './repository.js'

export class OperLogService {
  constructor(private repository: OperLogRepository) {}

  async list(params: OperLogListQuery): Promise<OperLogListResponse> {
    const { pageNum = 1, pageSize = 10 } = params
    const result = await this.repository.findPage({ ...params, pageNum, pageSize })
    return {
      list: result.list.map((item: any) => this.mapToDTO(item)),
      total: result.total,
      pageNum,
      pageSize
    }
  }

  async getById(id: number): Promise<OperLogResponse | null> {
    const log = await this.repository.findById(id)
    if (!log) return null
    return this.mapToDTO(log)
  }

  async remove(id: number): Promise<boolean> {
    return this.repository.remove(id)
  }

  async clearAll(): Promise<{ count: number }> {
    const count = await this.repository.clearAll()
    return { count }
  }

  mapToDTO(log: any): OperLogResponse {
    return {
      id: log.id,
      title: log.title,
      businessType: log.businessType,
      method: log.method,
      requestMethod: log.requestMethod,
      operatorType: log.operatorType,
      operName: log.operName,
      deptName: log.deptName,
      operUrl: log.operUrl,
      operIp: log.operIp,
      operLocation: log.operLocation,
      operParam: log.operParam,
      jsonResult: log.jsonResult,
      status: log.status,
      errorMsg: log.errorMsg,
      operTime: log.operTime
    }
  }
}
