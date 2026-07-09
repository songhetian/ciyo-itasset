import type { PrismaClient } from '@prisma/client'
import type { AccessoryListQuery, CreateAccessoryInput, UpdateAccessoryInput } from './schema.js'

export interface PaginatedResult<T> {
  list: T[]
  total: number
}

export class AccessoryRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: AccessoryListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, categoryId, brandId, status, lowStock } = params
    const where: any = {}

    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { assetNumber: { contains: keyword } }
      ]
    }
    if (categoryId !== undefined) {
      where.categoryId = categoryId
    }
    if (brandId !== undefined) {
      where.brands = {
        some: { brandId }
      }
    }
    if (status !== undefined && status !== '') {
      where.status = status
    }
    if (lowStock === 'true') {
      where.AND = [
        { quantity: { lt: (this.prisma as any).accessory.fields.minQuantity } }
      ]
    }

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).accessory.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          brands: {
            include: { brand: true }
          }
        }
      }),
      (this.prisma as any).accessory.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).accessory.findUnique({
      where: { id },
      include: {
        brands: {
          include: { brand: true }
        }
      }
    })
  }

  async findByAssetNumber(assetNumber: string): Promise<any | null> {
    return (this.prisma as any).accessory.findUnique({ where: { assetNumber } })
  }

  async create(data: CreateAccessoryInput): Promise<any> {
    const { brandIds, ...rest } = data
    const createData: any = { ...rest }

    if (brandIds && brandIds.length > 0) {
      createData.brands = {
        create: brandIds.map((brandId: number) => ({ brandId }))
      }
    }

    return (this.prisma as any).accessory.create({
      data: createData,
      include: {
        brands: {
          include: { brand: true }
        }
      }
    })
  }

  async update(id: number, data: UpdateAccessoryInput): Promise<any | null> {
    const accessory = await this.findById(id)
    if (!accessory) return null

    const { brandIds, ...rest } = data
    const updateData: any = { ...rest }

    if (brandIds !== undefined) {
      updateData.brands = {
        deleteMany: {},
        create: brandIds.map((brandId: number) => ({ brandId }))
      }
    }

    return (this.prisma as any).accessory.update({
      where: { id },
      data: updateData,
      include: {
        brands: {
          include: { brand: true }
        }
      }
    })
  }

  async remove(id: number): Promise<boolean> {
    const accessory = await this.findById(id)
    if (!accessory) return false
    await (this.prisma as any).accessory.delete({ where: { id } })
    return true
  }
}
