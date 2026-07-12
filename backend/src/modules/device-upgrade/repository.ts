import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { DeviceUpgradeListQuery, CreateDeviceUpgradeInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import { withTransaction } from '../../lib/transaction.js'

export class DeviceUpgradeRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'deviceUpgrade', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: DeviceUpgradeListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, deviceId, operationType } = params
    const where: any = {}
    if (deviceId !== undefined) where.deviceId = deviceId
    if (operationType) where.operationType = operationType
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  /**
   * 执行设备升级（事务包裹）：
   * 1. 更新设备配件关联表（itam_device_accessories）
   * 2. 创建升级记录（itam_device_upgrades）
   */
  async performUpgrade(
    data: CreateDeviceUpgradeInput & { operatorId: number }
  ): Promise<any> {
    const { deviceId, accessoryId, operationType, originalAccessoryId, quantity, note, operatorId } = data

    return withTransaction(async (tx) => {
      switch (operationType) {
        case 'ADD':
          await tx.deviceAccessory.upsert({
            where: { deviceId_accessoryId: { deviceId, accessoryId } },
            update: { quantity: { increment: quantity }, deleted: false },
            create: { deviceId, accessoryId, quantity, deleted: false }
          })
          break
        case 'REMOVE':
          await tx.deviceAccessory.updateMany({
            where: { deviceId, accessoryId, deleted: false },
            data: { deleted: true }
          })
          break
        case 'REPLACE':
          if (originalAccessoryId) {
            await tx.deviceAccessory.updateMany({
              where: { deviceId, accessoryId: originalAccessoryId, deleted: false },
              data: { deleted: true }
            })
          }
          await tx.deviceAccessory.upsert({
            where: { deviceId_accessoryId: { deviceId, accessoryId } },
            update: { quantity, deleted: false },
            create: { deviceId, accessoryId, quantity, deleted: false }
          })
          break
      }

      const upgrade = await tx.deviceUpgrade.create({
        data: {
          deviceId,
          accessoryId,
          operationType,
          originalAccessoryId: originalAccessoryId ?? null,
          quantity,
          note: note ?? null,
          createBy: operatorId
        }
      })

      return upgrade
    })
  }
}
