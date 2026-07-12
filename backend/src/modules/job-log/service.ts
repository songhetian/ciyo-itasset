import type { JobLogResponse, JobLogListQuery, JobLogListResponse } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { JobLogRepository } from './repository.js'

export class JobLogService extends BaseService<any, JobLogResponse> {
  constructor(repository: JobLogRepository) {
    super(repository)
  }

  async getList(params: JobLogListQuery): Promise<JobLogListResponse> {
    return this.paginate(params, p => (this.repository as JobLogRepository).findAll(p))
  }

  mapToDTO(jobLog: any): JobLogResponse {
    return {
      id: jobLog.id,
      jobName: jobLog.jobName,
      jobGroup: jobLog.jobGroup,
      invokeTarget: jobLog.invokeTarget,
      jobMessage: jobLog.jobMessage ?? '',
      status: jobLog.status,
      exceptionInfo: jobLog.exceptionInfo ?? '',
      createTime: jobLog.createTime ?? null
    }
  }

  async clear(): Promise<number> {
    return (this.repository as JobLogRepository).clear()
  }
}
