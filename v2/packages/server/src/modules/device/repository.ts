import type { PrismaClient } from '@prisma/client'
import type { DeviceListQuery, CreateDeviceInput, UpdateDeviceInput } from './schema.js'

export interface PaginatedResult<T> {
  list: T[]
  total: number
}

export class DeviceRepository {
  constructor(private prisma: PrismaClient) {}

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
    if (modelId !== undefined) {
      where.modelId = modelId
    }
    if (categoryId !== undefined) {
      where.categoryId = categoryId
    }
    if (assetStatus) {
      where.assetStatus = assetStatus
    }
    if (deptId !== undefined) {
      where.deptId = deptId
    }

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).device.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          model: { select: { name: true } }
        }
      }),
      (this.prisma as any).device.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).device.findUnique({
      where: { id },
      include: {
        model: { select: { name: true } },
        accessories: {
          include: { accessory: true }
        }
      }
    })
  }

  async findByDeviceNo(deviceNo: string): Promise<any | null> {
    return (this.prisma as any).device.findUnique({ where: { deviceNo } })
  }

  async create(data: CreateDeviceInput, modelAccessories: any[]): Promise<any> {
    const accessoriesData = modelAccessories.map((item: any) => ({
      accessoryId: item.accessoryId,
      quantity: item.quantity
    }))

    return (this.prisma as any).device.create({
      data: {
        ...data,
        assetStatus: 'in_stock',
        accessories: {
          create: accessoriesData
        }
      },
      include: {
        model: { select: { name: true } },
        accessories: {
          include: { accessory: true }
        }
      }
    })
  }

  async update(id: number, data: UpdateDeviceInput): Promise<any | null> {
    const device = await this.findById(id)
    if (!device) return null
    return (this.prisma as any).device.update({
      where: { id },
      data,
      include: {
        model: { select: { name: true } }
      }
    })
  }

  async remove(id: number): Promise<boolean> {
    const device = await this.findById(id)
    if (!device) return false
    await (this.prisma as any).device.delete({ where: { id } })
    return true
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const device = await this.findById(id)
    if (!device) return null
    return (this.prisma as any).device.update({
      where: { id },
      data: { assetStatus: status, ...extra },
      include: {
        model: { select: { name: true } }
      }
    })
  }

  async findAccessories(deviceId: number): Promise<any[]> {
    return (this.prisma as any).deviceAccessory.findMany({
      where: { deviceId },
      include: { accessory: true }
    })
  }

  async addAccessory(deviceId: number, accessoryId: number, quantity: number): Promise<any> {
    const existing = await (this.prisma as any).deviceAccessory.findUnique({
      where: {
        deviceId_accessoryId: { deviceId, accessoryId }
      }
    })

    if (existing) {
      return (this.prisma as any).deviceAccessory.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
        include: { accessory: true }
      })
    }

    return (this.prisma as any).deviceAccessory.create({
      data: { deviceId, accessoryId, quantity },
      include: { accessory: true }
    })
  }

  async removeAccessory(deviceId: number, accessoryId: number): Promise<boolean> {
    const result = await (this.prisma as any).deviceAccessory.deleteMany({
      where: { deviceId, accessoryId }
    })
    return result.count > 0
  }

  async updateAccessoryQuantity(deviceId: number, accessoryId: number, quantity: number): Promise<any | null> {
    const existing = await (this.prisma as any).deviceAccessory.findUnique({
      where: {
        deviceId_accessoryId: { deviceId, accessoryId }
      }
    })
    if (!existing) return null

    if (quantity <= 0) {
      await (this.prisma as any).deviceAccessory.delete({ where: { id: existing.id } })
      return null
    }

    return (this.prisma as any).deviceAccessory.update({
      where: { id: existing.id },
      data: { quantity },
      include: { accessory: true }
    })
  }

  async findModelById(modelId: number): Promise<any | null> {
    return (this.prisma as any).model.findUnique({
      where: { id: modelId },
      include: {
        accessories: {
          include: { accessory: true }
        }
      }
    })
  }

  async recordUpgrade(data: any): Promise<any> {
    return (this.prisma as any).deviceUpgrade.create({ data })
  }
}
