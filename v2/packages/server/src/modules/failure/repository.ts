import type { PrismaClient } from '@prisma/client'
import type { FailureListQuery, CreateFailureInput } from './schema.js'

export interface PaginatedResult<T> { list: T[]; total: number }

export class FailureRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: FailureListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, deviceId, status } = params
    const where: any = {}

    if (keyword) {
      where.OR = [
        { failureName: { contains: keyword } },
        { device: { deviceNo: { contains: keyword } } },
        { device: { name: { contains: keyword } } }
      ]
    }
    if (deviceId !== undefined) where.deviceId = deviceId
    if (status) where.status = status

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).failure.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          device: { select: { id: true, deviceNo: true, name: true } },
          reporter: { select: { id: true, nickName: true } },
          resolver: { select: { id: true, nickName: true } }
        }
      }),
      (this.prisma as any).failure.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).failure.findUnique({
      where: { id },
      include: {
        device: { select: { id: true, deviceNo: true, name: true } },
        reporter: { select: { id: true, nickName: true } },
        resolver: { select: { id: true, nickName: true } }
      }
    })
  }

  async create(data: CreateFailureInput, reportedBy: number): Promise<any> {
    return (this.prisma as any).failure.create({
      data: {
        ...data,
        status: 'pending',
        reportedBy,
        failureDate: new Date(data.failureDate)
      },
      include: {
        device: { select: { id: true, deviceNo: true, name: true } },
        reporter: { select: { id: true, nickName: true } },
        resolver: { select: { id: true, nickName: true } }
      }
    })
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const failure = await this.findById(id)
    if (!failure) return null
    return (this.prisma as any).failure.update({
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
    return (this.prisma as any).device.update({
      where: { id: deviceId },
      data: { assetStatus: status }
    })
  }

  async findDeviceById(id: number): Promise<any | null> {
    return (this.prisma as any).device.findUnique({ where: { id } })
  }
}
