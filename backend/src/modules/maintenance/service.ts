import type {
  MaintenanceListQuery, MaintenanceListResponse, MaintenanceResponse,
  CreateMaintenanceInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { MaintenanceRepository } from './repository.js'
import { withTransaction } from '../../lib/transaction.js'
import { BusinessError } from '../../lib/errors.js'
import { structuredLog } from '../../lib/logger.js'
import type { FastifyBaseLogger } from 'fastify'
import { RepairStatus } from '@ciyo/shared'

export class MaintenanceService extends BaseService<any, MaintenanceResponse, MaintenanceRepository> {
  constructor(
    repository: MaintenanceRepository,
    private logger?: FastifyBaseLogger
  ) {
    super(repository)
  }

  async getList(params: MaintenanceListQuery): Promise<MaintenanceListResponse> {
    return this.paginate(params, p => this.repo.findAll(p))
  }

  mapToDTO(m: any): MaintenanceResponse {
    return {
      id: m.id,
      deviceId: m.deviceId,
      deviceNo: m.device?.deviceNo ?? null,
      deviceName: m.device?.name ?? null,
      failureId: m.failureId ?? null,
      failureName: m.failure?.failureName ?? null,
      maintenanceType: m.maintenanceType,
      description: m.description ?? null,
      status: m.status,
      assigneeId: m.assigneeId ?? null,
      assigneeName: m.assignee?.nickName ?? null,
      completeTime: m.completeTime ?? null,
      createTime: m.createTime,
      createdAt: m.createTime,
      updatedAt: m.updateTime ?? m.createTime
    }
  }

  async create(input: CreateMaintenanceInput): Promise<MaintenanceResponse> {
    const m = await this.repo.create(input)
    return this.mapToDTO(m)
  }

  async start(id: number): Promise<MaintenanceResponse | null> {
    const existing = await this.repo.findById(id)
    if (!existing) return null

    if (existing.status !== RepairStatus.PENDING) {
      throw new BusinessError(400, `维修状态不允许开始，当前状态: ${existing.status}`)
    }

    await this.repo.update(id, { status: RepairStatus.IN_PROGRESS })

    structuredLog(this.logger!, 'info', 'MaintenanceService', 'start', '维修开始', {
      maintenanceId: id,
      deviceId: existing.deviceId
    })

    const m = await this.repo.findById(id)
    return m ? this.mapToDTO(m) : null
  }

  async complete(id: number): Promise<MaintenanceResponse | null> {
    const existing = await this.repo.findById(id)
    if (!existing) return null

    if (existing.status !== RepairStatus.IN_PROGRESS) {
      throw new BusinessError(400, `维修状态不允许完成，当前状态: ${existing.status}`)
    }

    const { deviceId } = existing
    await this.repo.completeMaintenance(id, deviceId)

    structuredLog(this.logger!, 'info', 'MaintenanceService', 'complete', '维修完成', {
      maintenanceId: id,
      deviceId
    })

    const m = await this.repo.findById(id)
    return m ? this.mapToDTO(m) : null
  }
}
