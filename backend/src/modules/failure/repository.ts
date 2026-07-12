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
    super(prisma, 'failure', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: FailureListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, deviceId, deptId, status } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { failureName: { contains: keyword } },
        { device: { deviceNo: { contains: keyword } } },
        { device: { name: { contains: keyword } } }
      ]
    }
    if (deviceId !== undefined) where.deviceId = deviceId
    if (deptId !== undefined) where.device = { ...(where.device || {}), deptId }
    if (status) where.status = status
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' },
      include: {
        device: { select: { id: true, deviceNo: true, name: true } },
        reporter: { select: { id: true, nickName: true } },
        resolver: { select: { id: true, nickName: true } }
      }
    })
  }

  async create(data: CreateFailureInput, reportedBy: number): Promise<any> {
    return super.create({
      ...data,
      status: FaultStatus.REPORTED,
      reportedBy,
      failureDate: new Date(data.failureDate)
    }, {
      device: { select: { id: true, deviceNo: true, name: true } },
      reporter: { select: { id: true, nickName: true } },
      resolver: { select: { id: true, nickName: true } }
    })
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const failure = await this.findById(id)
    if (!failure) return null
    return this.delegate.update({
      where: { id },
      data: { status, ...extra },
      include: {
        device: { select: { id: true, deviceNo: true, name: true } },
        reporter: { select: { id: true, nickName: true } },
        resolver: { select: { id: true, nickName: true } }
      }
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
      await tx.failure.update({
        where: { id },
        data: {
          status: FaultStatus.RESOLVED,
          resolvedBy,
          resolvedDate: new Date()
        }
      })

      if (deviceId) {
        await tx.device.update({
          where: { id: deviceId },
          data: { assetStatus: DeviceStatus.USING }
        })
      }
    })
  }

  /**
   * 创建故障记录 + 更新设备状态（原子事务）
   */
  async createFailure(data: CreateFailureInput, reportedBy: number, deviceStatus: string): Promise<any> {
    return withTransaction(async (tx) => {
      const failure = await tx.failure.create({
        data: {
          ...data,
          status: FaultStatus.REPORTED,
          reportedBy,
          failureDate: new Date(data.failureDate)
        },
        include: {
          device: { select: { id: true, deviceNo: true, name: true } },
          reporter: { select: { id: true, nickName: true } },
          resolver: { select: { id: true, nickName: true } }
        }
      })

      await tx.device.update({
        where: { id: data.deviceId },
        data: { assetStatus: deviceStatus }
      })

      return failure
    })
  }
}
