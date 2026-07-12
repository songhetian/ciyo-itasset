import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { MaintenanceListQuery, CreateMaintenanceInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { IDeviceRepository } from '../../lib/interfaces.js'
import { withTransaction } from '../../lib/transaction.js'
import { DeviceStatus, RepairStatus } from '@ciyo/shared'

export class MaintenanceRepository extends BaseRepository<any> {
  constructor(
    prisma: PrismaClient,
    private deviceRepository?: IDeviceRepository
  ) {
    super(prisma, 'repair', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: MaintenanceListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, deviceId, deptId, status } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { description: { contains: keyword } },
        { repairNo: { contains: keyword } }
      ]
    }
    if (deviceId !== undefined) where.deviceId = deviceId
    if (status) where.status = status
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async create(data: CreateMaintenanceInput): Promise<any> {
    return super.create({
      ...data,
      status: RepairStatus.PENDING,
      createTime: new Date()
    })
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const m = await this.findById(id)
    if (!m) return null
    return this.delegate.update({
      where: { id },
      data: { status, ...extra }
    })
  }

  async updateDeviceStatus(deviceId: number, status: string): Promise<any> {
    return this.deviceRepository!.updateStatus(deviceId, status)
  }

  async completeMaintenance(id: number, deviceId: number | null): Promise<void> {
    await withTransaction(async (tx) => {
      await tx.repair.update({
        where: { id },
        data: {
          status: RepairStatus.COMPLETED,
          completeTime: new Date()
        }
      })

      if (deviceId) {
        await tx.device.update({
          where: { id: deviceId },
          data: { assetsStatus: DeviceStatus.USING }
        })
      }
    })
  }
}
