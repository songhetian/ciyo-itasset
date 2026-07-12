import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { StocktakeListQuery, CreateStocktakeInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { IDeviceRepository } from '../../lib/interfaces.js'
import { InventoryStatus, InventoryResult } from '@ciyo/shared'

export class StocktakeRepository extends BaseRepository<any> {
  constructor(
    prisma: PrismaClient,
    private deviceRepository?: IDeviceRepository
  ) {
    super(prisma, 'inventory', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: StocktakeListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, deptId, status } = params
    const where: any = {}
    if (keyword) where.name = { contains: keyword }
    if (deptId !== undefined) where.deptId = deptId
    if (status) where.status = status
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findById(id: number): Promise<any | null> {
    return this.delegate.findUnique({
      where: this.buildWhere({ id })
    })
  }

  async create(data: any, ...extra: any[]): Promise<any> {
    const devices = extra[0] as any[] || []
    const itemsData = devices.map((d: any) => ({
      deviceId: d.id,
      result: 'pending'
    }))
    return this.delegate.create({
      data: {
        ...data,
        status: 'in_progress',
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        items: { create: itemsData }
      }
    })
  }

  async findItemByDevice(inventoryId: number, deviceId: number): Promise<any | null> {
    return this.prisma.inventoryItem.findFirst({
      where: { inventoryId, deviceId }
    })
  }

  async findItemByDeviceNo(inventoryId: number, deviceNo: string): Promise<any | null> {
    const device = await this.deviceRepository?.findByDeviceNo(deviceNo)
    if (!device) return null
    return this.prisma.inventoryItem.findFirst({
      where: { inventoryId, deviceId: device.id }
    })
  }

  async scanItem(inventoryId: number, deviceId: number, checkerId: number): Promise<any | null> {
    const item = await this.prisma.inventoryItem.findFirst({
      where: { inventoryId, deviceId }
    })
    if (!item) return null
    return this.prisma.inventoryItem.update({
      where: { id: item.id },
      data: { result: InventoryResult.NORMAL, checkerId, checkTime: new Date() }
    })
  }

  async updateStatus(id: number, status: string): Promise<any | null> {
    const s = await this.findById(id)
    if (!s) return null
    return this.delegate.update({
      where: { id },
      data: { status }
    })
  }

  async findDevicesByDept(deptId: number, categoryId?: number | null): Promise<any[]> {
    return this.deviceRepository!.findByDept(deptId, categoryId)
  }

  async findDeviceByNo(deviceNo: string): Promise<any | null> {
    return this.deviceRepository!.findByDeviceNo(deviceNo)
  }
}
