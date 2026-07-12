import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { FailureListQuery, CreateFailureInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { IDeviceRepository } from '../../lib/interfaces.js'
import { withTransaction } from '../../lib/transaction.js'
import { DeviceStatus, FaultStatus } from '@ciyo/shared'

export class FailureRepository extends BaseRepository<any> {
  constructor(
    prisma: PrismaClient,
    private deviceRepository?: IDeviceRepository
  ) {
    super(prisma, 'fault', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async generateFaultNo(): Promise<string> {
    const date = new Date()
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
    return `FLT-${dateStr}-${random}`
  }

  async findAll(params: FailureListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, deviceId, deptId, status } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { failureName: { contains: keyword } }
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

  async create(data: any, ...extra: any[]): Promise<any> {
    return super.create({
      ...data,
      status: FaultStatus.REPORTED,
      reporterId: data.reportedBy
    })
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const failure = await this.findById(id)
    if (!failure) return null
    return this.delegate.update({
      where: { id },
      data: { status, ...extra }
    })
  }

  async updateDeviceStatus(deviceId: number, status: string): Promise<any> {
    return this.deviceRepository!.updateStatus(deviceId, status)
  }

  async findDeviceById(id: number): Promise<any | null> {
    return this.deviceRepository!.findById(id)
  }

  async resolveFailure(id: number, resolvedBy: number, deviceId: number | null): Promise<void> {
    await withTransaction(async (tx) => {
      await tx.fault.update({
        where: { id },
        data: {
          status: FaultStatus.RESOLVED,
          resolvedBy,
          resolveTime: new Date()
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

  /**
   * 创建故障记录 + 更新设备状态（原子事务）
   */
  async createFailure(data: CreateFailureInput, reportedBy: number, deviceStatus: string): Promise<any> {
    return withTransaction(async (tx) => {
      const faultNo = await this.generateFaultNo()
      const failure = await tx.fault.create({
        data: {
          faultNo,
          deviceId: data.deviceId,
          faultType: 'OTHER',
          failureName: data.failureName,
          failureDate: data.failureDate,
          faultDescription: data.failureDescription ?? null,
          status: FaultStatus.REPORTED,
          reporterId: reportedBy
        }
      })

      await tx.device.update({
        where: { id: data.deviceId },
        data: { assetsStatus: deviceStatus }
      })

      return failure
    })
  }
}
