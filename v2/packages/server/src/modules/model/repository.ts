import type { PrismaClient } from '@prisma/client'
import type { ModelListQuery, CreateModelInput, UpdateModelInput } from './schema.js'

export interface PaginatedResult<T> {
  list: T[]
  total: number
}

export class ModelRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: ModelListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, categoryId, status } = params
    const where: any = {}

    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { modelNumber: { contains: keyword } }
      ]
    }
    if (categoryId !== undefined) {
      where.categoryId = categoryId
    }
    if (status !== undefined && status !== '') {
      where.status = status
    }

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).model.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          accessories: {
            include: { accessory: true }
          }
        }
      }),
      (this.prisma as any).model.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).model.findUnique({
      where: { id },
      include: {
        accessories: {
          include: { accessory: true }
        }
      }
    })
  }

  async findByModelNumber(modelNumber: string): Promise<any | null> {
    return (this.prisma as any).model.findUnique({ where: { modelNumber } })
  }

  async create(data: CreateModelInput): Promise<any> {
    const { accessories, ...rest } = data
    const createData: any = { ...rest }

    if (accessories && accessories.length > 0) {
      createData.accessories = {
        create: accessories.map((item: any) => ({
          accessoryId: item.accessoryId,
          quantity: item.quantity
        }))
      }
    }

    return (this.prisma as any).model.create({
      data: createData,
      include: {
        accessories: {
          include: { accessory: true }
        }
      }
    })
  }

  async update(id: number, data: UpdateModelInput): Promise<any | null> {
    const model = await this.findById(id)
    if (!model) return null

    const { accessories, ...rest } = data
    const updateData: any = { ...rest }

    if (accessories !== undefined) {
      updateData.accessories = {
        deleteMany: {},
        create: accessories.map((item: any) => ({
          accessoryId: item.accessoryId,
          quantity: item.quantity
        }))
      }
    }

    return (this.prisma as any).model.update({
      where: { id },
      data: updateData,
      include: {
        accessories: {
          include: { accessory: true }
        }
      }
    })
  }

  async remove(id: number): Promise<boolean> {
    const model = await this.findById(id)
    if (!model) return false
    await (this.prisma as any).model.delete({ where: { id } })
    return true
  }

  async findAccessoryById(id: number): Promise<any | null> {
    return (this.prisma as any).accessory.findUnique({
      where: { id },
      select: { id: true, name: true }
    })
  }
}
