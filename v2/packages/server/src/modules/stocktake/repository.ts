import type { PrismaClient } from '@prisma/client'
import type { StocktakeListQuery, CreateStocktakeInput } from './schema.js'

export interface PaginatedResult<T> { list: T[]; total: number }

export class StocktakeRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: StocktakeListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, deptId, status } = params
    const where: any = {}

    if (keyword) where.name = { contains: keyword }
    if (deptId !== undefined) where.deptId = deptId
    if (status) where.status = status

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).stocktake.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          dept: { select: { id: true, name: true } },
          manager: { select: { id: true, nickName: true } }
        }
      }),
      (this.prisma as any).stocktake.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).stocktake.findUnique({
      where: { id },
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

    return (this.prisma as any).stocktake.create({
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
    return (this.prisma as any).stocktakeItem.findFirst({
      where: { stocktakeId, assetId },
      include: { device: { select: { id: true, deviceNo: true, name: true } } }
    })
  }

  async findItemByDeviceNo(stocktakeId: number, deviceNo: string): Promise<any | null> {
    return (this.prisma as any).stocktakeItem.findFirst({
      where: {
        stocktakeId,
        device: { deviceNo }
      },
      include: { device: { select: { id: true, deviceNo: true, name: true } } }
    })
  }

  async scanItem(stocktakeId: number, assetId: number, scannedBy: number): Promise<any | null> {
    const item = await this.findItemByDevice(stocktakeId, assetId)
    if (!item) return null

    return (this.prisma as any).stocktakeItem.update({
      where: { id: item.id },
      data: { status: 'normal', scannedBy, scannedAt: new Date() },
      include: { device: { select: { id: true, deviceNo: true, name: true } } }
    })
  }

  async updateStatus(id: number, status: string): Promise<any | null> {
    const s = await this.findById(id)
    if (!s) return null
    return (this.prisma as any).stocktake.update({
      where: { id },
      data: { status },
      include: {
        dept: { select: { id: true, name: true } },
        manager: { select: { id: true, nickName: true } }
      }
    })
  }

  async findDevicesByDept(deptId: number, categoryId?: number | null): Promise<any[]> {
    const where: any = { deptId }
    if (categoryId !== undefined && categoryId !== null) {
      where.categoryId = categoryId
    }
    return (this.prisma as any).device.findMany({ where })
  }

  async findDeviceByNo(deviceNo: string): Promise<any | null> {
    return (this.prisma as any).device.findUnique({ where: { deviceNo } })
  }
}
