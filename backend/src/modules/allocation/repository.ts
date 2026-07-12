import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { AllocationListQuery, CreateAllocationInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import { withTransaction } from '../../lib/transaction.js'
import { AllocationStatus, DeviceStatus } from '@ciyo/shared'

export class AllocationRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'allocation', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: AllocationListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, assetType, status, ownerId } = params
    const where: any = {}
    if (assetType) where.assetType = assetType
    if (status) where.status = status
    if (ownerId !== undefined) where.ownerId = ownerId
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findDeviceById(id: number): Promise<any | null> {
    return this.prisma.device.findUnique({ where: { id } })
  }

  async findAccessoryById(id: number): Promise<any | null> {
    return this.prisma.accessory.findUnique({ where: { id } })
  }

  async reduceAccessoryStock(accessoryId: number, quantity: number): Promise<void> {
    await this.prisma.accessory.update({
      where: { id: accessoryId },
      data: { quantity: { decrement: quantity } }
    })
  }

  async restoreAccessoryStock(accessoryId: number, quantity: number): Promise<void> {
    await this.prisma.accessory.update({
      where: { id: accessoryId },
      data: { quantity: { increment: quantity } }
    })
  }

  /**
   * 创建分配记录（事务包裹）
   * - 设备：创建分配记录 + 变更设备状态 in_stock → using
   * - 配件：创建分配记录 + 扣减库存
   */
  async allocateAsset(
    data: CreateAllocationInput & { createBy: number },
    reduceStock: boolean
  ): Promise<any> {
    return withTransaction(async (tx) => {
      const allocation = await tx.allocation.create({
        data: {
          assetId: data.assetId,
          assetType: data.assetType,
          ownerId: data.ownerId ?? null,
          ownerType: data.ownerType,
          quantity: data.quantity,
          status: data.status,
          expectedReturnDate: data.expectedReturnDate ? new Date(data.expectedReturnDate) : null,
          note: data.note ?? null,
          createBy: data.createBy
        }
      })

      if (data.assetType === 'device' && data.status === AllocationStatus.ACTIVE) {
        await tx.device.update({
          where: { id: data.assetId },
          data: { assetsStatus: DeviceStatus.USING }
        })
      }

      if (reduceStock && data.status === AllocationStatus.ACTIVE) {
        await tx.accessory.update({
          where: { id: data.assetId },
          data: { quantity: { decrement: data.quantity } }
        })
      }

      return allocation
    })
  }

  /**
   * 归还分配记录（事务包裹）
   * - 设备：更新分配状态 + 变更设备状态 using → in_stock
   * - 配件：更新分配状态 + 恢复库存
   */
  async returnAllocation(id: number, restoreStock: boolean): Promise<any | null> {
    const existing = await this.findById(id)
    if (!existing) return null

    await withTransaction(async (tx) => {
      await tx.allocation.update({
        where: { id },
        data: {
          status: AllocationStatus.RETURNED,
          returnDate: new Date()
        }
      })

      if (existing.assetType === 'device') {
        await tx.device.update({
          where: { id: existing.assetId },
          data: { assetsStatus: DeviceStatus.IN_STOCK }
        })
      }

      if (restoreStock) {
        await tx.accessory.update({
          where: { id: existing.assetId },
          data: { quantity: { increment: existing.quantity } }
        })
      }
    })

    return this.findById(id)
  }
}
