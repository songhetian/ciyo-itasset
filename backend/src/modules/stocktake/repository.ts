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
    super(prisma, 'stocktake', { field: 'deleted', activeValue: false, removedValue: true })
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
      orderBy: { createTime: 'desc' },
      include: {
        dept: { select: { id: true, name: true } },
        manager: { select: { id: true, nickName: true } }
      }
    })
  }

  async findById(id: number): Promise<any | null> {
    return this.delegate.findUnique({
      where: this.buildWhere({ id }),
      include: {
        dept: { select: { id: true, name: true } },
        manager: { select: { id: true, nickName: true } },
        items: {
          include: {
            device: { select: { id: true, deviceNo: true, name: true } }
          }
        }
      }
    })
  }

  async create(data: CreateStocktakeInput, devices: any[]): Promise<any> {
    const itemsData = devices.map((d: any) => ({
      assetId: d.id,
      status: 'pending'
    }))
    return this.delegate.create({
      data: {
        ...data,
        status: 'in_progress',
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        items: { create: itemsData }
      },
      include: {
        dept: { select: { id: true, name: true } },
        manager: { select: { id: true, nickName: true } },
        items: { include: { device: { select: { id: true, deviceNo: true, name: true } } } }
      }
    })
  }

  async findItemByDevice(stocktakeId: number, assetId: number): Promise<any | null> {
    return this.prisma.stocktakeItem.findFirst({
      where: { stocktakeId, assetId },
      include: { device: { select: { id: true, deviceNo: true, name: true } } }
    })
  }

  async findItemByDeviceNo(stocktakeId: number, deviceNo: string): Promise<any | null> {
    return this.prisma.stocktakeItem.findFirst({
      where: { stocktakeId, device: { deviceNo } },
      include: { device: { select: { id: true, deviceNo: true, name: true } } }
    })
  }

  async scanItem(stocktakeId: number, assetId: number, scannedBy: number): Promise<any | null> {
    return this.prisma.stocktakeItem.update({
      where: { stocktakeId, assetId },
      data: { status: InventoryResult.NORMAL, scannedBy, scannedAt: new Date() },
      include: { device: { select: { id: true, deviceNo: true, name: true } } }
    })
  }

  async updateStatus(id: number, status: string): Promise<any | null> {
    const s = await this.findById(id)
    if (!s) return null
    return this.delegate.update({
      where: { id },
      data: { status },
      include: {
        dept: { select: { id: true, name: true } },
        manager: { select: { id: true, nickName: true } }
      }
    })
  }

  async findDevicesByDept(deptId: number, categoryId?: number | null): Promise<any[]> {
    return this.deviceRepository!.findByDept(deptId, categoryId)
  }

  async findDeviceByNo(deviceNo: string): Promise<any | null> {
    return this.deviceRepository!.findByDeviceNo(deviceNo)
  }
}
