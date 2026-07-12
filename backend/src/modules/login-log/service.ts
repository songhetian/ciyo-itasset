import type {
  LoginLogListQuery,
  LoginLogListResponse,
  LoginLogResponse
} from './schema.js'
import type { LoginLogRepository } from './repository.js'

export class LoginLogService {
  constructor(private repository: LoginLogRepository) {}

  async list(params: LoginLogListQuery): Promise<LoginLogListResponse> {
    const { pageNum = 1, pageSize = 10 } = params
    const result = await this.repository.findPage({ ...params, pageNum, pageSize })
    return {
      list: result.list.map((item: any) => this.mapToDTO(item)),
      total: result.total,
      pageNum,
      pageSize
    }
  }

  async clearAll(): Promise<{ count: number }> {
    const count = await this.repository.clearAll()
    return { count }
  }

  mapToDTO(log: any): LoginLogResponse {
    return {
      id: log.id,
      userName: log.userName,
      ipaddr: log.ipaddr,
      status: log.status,
      loginTime: log.loginTime,
      msg: log.msg
    }
  }
}
