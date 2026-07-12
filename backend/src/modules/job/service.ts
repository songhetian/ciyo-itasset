import type { JobResponse, JobListQuery, JobListResponse } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { JobRepository } from './repository.js'

export class JobService extends BaseService<any, JobResponse> {
  constructor(repository: JobRepository) {
    super(repository)
  }

  async getList(params: JobListQuery): Promise<JobListResponse> {
    return this.paginate(params, p => (this.repository as JobRepository).findAll(p))
  }

  mapToDTO(job: any): JobResponse {
    return {
      id: job.id,
      jobName: job.jobName,
      jobGroup: job.jobGroup,
      invokeTarget: job.invokeTarget,
      cronExpression: job.cronExpression,
      misfirePolicy: job.misfirePolicy,
      concurrent: job.concurrent,
      status: job.status,
      startTime: job.startTime ?? null,
      endTime: job.endTime ?? null,
      createBy: job.createBy ?? null,
      createTime: job.createTime ?? null,
      updateBy: job.updateBy ?? null,
      updateTime: job.updateTime ?? null,
      remark: job.remark ?? ''
    }
  }

  async runOnce(id: number): Promise<boolean> {
    const job = await this.repository.findById(id)
    if (!job) return false
    return true
  }

  async pause(id: number): Promise<JobResponse | null> {
    return this.update(id, { status: false })
  }

  async resume(id: number): Promise<JobResponse | null> {
    return this.update(id, { status: true })
  }
}
