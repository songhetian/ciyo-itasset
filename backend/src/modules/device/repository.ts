import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { DeviceListQuery, CreateDeviceInput, UpdateDeviceInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { IDeviceRepository, IModelRepository } from '../../lib/interfaces.js'
import { withTransaction } from '../../lib/transaction.js'
import { DeviceStatus } from '@ciyo/shared'

export class DeviceRepository extends BaseRepository<any> implements IDeviceRepository {
  constructor(
    prisma: PrismaClient,
    private modelRepository?: IModelRepository
  ) {
    super(prisma, 'device', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: DeviceListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, modelId, categoryId, assetStatus, deptId } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { deviceNo: { contains: keyword } },
        { name: { contains: keyword } },
        { serial: { contains: keyword } }
      ]
    }
    if (modelId !== undefined) where.modelId = modelId
    if (categoryId !== undefined) where.categoryId = categoryId
    if (assetStatus) where.assetStatus = assetStatus
    if (deptId !== undefined) where.deptId = deptId
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' },
      include: {
        model: { select: { name: true } }
      }
    })
  }

  async findByDeviceNo(deviceNo: string): Promise<any | null> {
    return this.delegate.findUnique({
      where: this.buildWhere({ deviceNo })
    })
  }

  async findByDept(deptId: number, categoryId?: number | null): Promise<any[]> {
    const where: any = { deptId }
    if (categoryId !== undefined && categoryId !== null) {
      where.categoryId = categoryId
    }
    return this.delegate.findMany({
      where: this.buildWhere(where),
      select: { id: true, deviceNo: true, name: true }
    })
  }

  async create(data: CreateDeviceInput, modelAccessories: any[]): Promise<any> {
    const accessoriesData = modelAccessories.map((item: any) => ({
      accessoryId: item.accessoryId,
      quantity: item.quantity
    }))
    return this.delegate.create({
      data: {
        ...data,
        assetStatus: DeviceStatus.IN_STOCK,
        accessories: { create: accessoriesData }
      },
      include: {
        model: { select: { name: true } },
        accessories: { include: { accessory: true } }
      }
    })
  }

  async update(id: number, data: UpdateDeviceInput): Promise<any | null> {
    const device = await this.findById(id)
    if (!device) return null
    return this.delegate.update({
      where: { id },
      data,
      include: {
        model: { select: { name: true } }
      }
    })
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const device = await this.findById(id)
    if (!device) return null
    return this.delegate.update({
      where: { id },
      data: { assetStatus: status, ...extra },
      include: {
        model: { select: { name: true } }
      }
    })
  }

  async findAccessories(deviceId: number): Promise<any[]> {
    return this.prisma.deviceAccessory.findMany({
      where: { deviceId },
      include: { accessory: true }
    })
  }

  async addAccessory(deviceId: number, accessoryId: number, quantity: number): Promise<any> {
    const existing = await this.prisma.deviceAccessory.findUnique({
      where: { deviceId_accessoryId: { deviceId, accessoryId } }
    })
    if (existing) {
      return this.prisma.deviceAccessory.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
        include: { accessory: true }
      })
    }
    return this.prisma.deviceAccessory.create({
      data: { deviceId, accessoryId, quantity },
      include: { accessory: true }
    })
  }

  async removeAccessory(deviceId: number, accessoryId: number): Promise<boolean> {
    const result = await this.prisma.deviceAccessory.updateMany({
      where: { deviceId, accessoryId, deleted: false },
      data: { deleted: true }
    })
    return result.count > 0
  }

  async updateAccessoryQuantity(deviceId: number, accessoryId: number, quantity: number): Promise<any | null> {
    const existing = await this.prisma.deviceAccessory.findUnique({
      where: { deviceId_accessoryId: { deviceId, accessoryId } }
    })
    if (!existing) return null
    if (quantity <= 0) {
      await this.prisma.deviceAccessory.update({ where: { id: existing.id }, data: { deleted: true } })
      return null
    }
    return this.prisma.deviceAccessory.update({
      where: { id: existing.id },
      data: { quantity },
      include: { accessory: true }
    })
  }

  async findModelById(modelId: number): Promise<any | null> {
    return this.modelRepository!.findById(modelId, {
      accessories: { include: { accessory: true } }
    })
  }

  async recordUpgrade(data: any): Promise<any> {
    return this.prisma.deviceUpgrade.create({ data })
  }

  async performUpgrade(deviceId: number, params: {
    operationType: string
    accessoryId: number
    quantity: number
    originalAccessoryId?: number | null
    note?: string | null
    operatorId: number
  }): Promise<void> {
    await withTransaction(async (tx) => {
      const { operationType, accessoryId, quantity, originalAccessoryId, note, operatorId } = params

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

      await tx.deviceUpgrade.create({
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
    })
  }
}
