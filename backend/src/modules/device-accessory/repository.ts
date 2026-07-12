import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { DeviceAccessoryListQuery } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export class DeviceAccessoryRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'deviceAccessory', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: DeviceAccessoryListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, deviceId, accessoryId } = params
    const where: any = {}
    if (deviceId !== undefined) where.deviceId = deviceId
    if (accessoryId !== undefined) where.accessoryId = accessoryId
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' },
      include: {
        device: { select: { id: true, name: true, deviceNo: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      }
    })
  }
}