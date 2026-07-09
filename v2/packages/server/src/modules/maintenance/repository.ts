import type { PrismaClient } from '@prisma/client'
import type { MaintenanceListQuery, CreateMaintenanceInput } from './schema.js'

export interface PaginatedResult<T> { list: T[]; total: number }

export class MaintenanceRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: MaintenanceListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, deviceId, status } = params
    const where: any = {}

    if (keyword) {
      where.OR = [
        { description: { contains: keyword } },
        { device: { deviceNo: { contains: keyword } } },
        { device: { name: { contains: keyword } } }
      ]
    }
    if (deviceId !== undefined) where.deviceId = deviceId
    if (status) where.status = status

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).maintenance.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          device: { select: { id: true, deviceNo: true, name: true } },
          failure: { select: { id: true, failureName: true } },
          assignee: { select: { id: true, nickName: true } }
        }
      }),
      (this.prisma as any).maintenance.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).maintenance.findUnique({
      where: { id },
      include: {
        device: { select: { id: true, deviceNo: true, name: true } },
        failure: { select: { id: true, failureName: true } },
        assignee: { select: { id: true, nickName: true } }
      }
    })
  }

  async create(data: CreateMaintenanceInput): Promise<any> {
    return (this.prisma as any).maintenance.create({
      data: {
        ...data,
        status: 'pending',
        createTime: new Date()
      },
      include: {
        device: { select: { id: true, deviceNo: true, name: true } },
        failure: { select: { id: true, failureName: true } },
        assignee: { select: { id: true, nickName: true } }
      }
    })
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const m = await this.findById(id)
    if (!m) return null
    return (this.prisma as any).maintenance.update({
      where: { id },
      data: { status, ...extra },
      include: {
        device: { select: { id: true, deviceNo: true, name: true } },
        failure: { select: { id: true, failureName: true } },
        assignee: { select: { id: true, nickName: true } }
      }
    })
  }

  async updateDeviceStatus(deviceId: number, status: string): Promise<any> {
    return (this.prisma as any).device.update({ where: { id: deviceId }, data: { assetStatus: status } })
  }
}
