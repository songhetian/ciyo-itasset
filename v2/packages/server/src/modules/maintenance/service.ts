import type {
  MaintenanceListQuery, MaintenanceListResponse, MaintenanceResponse,
  CreateMaintenanceInput
} from './schema.js'
import { MaintenanceRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class MaintenanceService {
  private maintenanceRepository: MaintenanceRepository

  constructor() {
    this.maintenanceRepository = new MaintenanceRepository(prisma as any)
  }

  async getList(params: MaintenanceListQuery): Promise<MaintenanceListResponse> {
    const { list, total } = await this.maintenanceRepository.findAll(params)
    return {
      list: list.map(m => this.toResponse(m)),
      total, pageNum: params.pageNum, pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<MaintenanceResponse | null> {
    const m = await this.maintenanceRepository.findById(id)
    return m ? this.toResponse(m) : null
  }

  async create(input: CreateMaintenanceInput): Promise<MaintenanceResponse> {
    const m = await this.maintenanceRepository.create(input)
    return this.toResponse(m)
  }

  async complete(id: number): Promise<MaintenanceResponse | null> {
    const existing = await this.maintenanceRepository.findById(id)
    if (!existing) return null

    const m = await this.maintenanceRepository.updateStatus(id, 'completed', {
      completeTime: new Date()
    })

    // 设备状态恢复 → using
    if (existing.deviceId) {
      await this.maintenanceRepository.updateDeviceStatus(existing.deviceId, 'using')
    }

    return m ? this.toResponse(m) : null
  }

  private toResponse(m: any): MaintenanceResponse {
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
      createTime: m.createTime,
      completeTime: m.completeTime ?? null,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt
    }
  }
}
