import type { PrismaClient } from '@prisma/client'
import type { BrandListQuery, CreateBrandInput, UpdateBrandInput } from './schema.js'

export interface PaginatedResult<T> {
  list: T[]
  total: number
}

export class BrandRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: BrandListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, status } = params
    const where: any = {}

    if (keyword) {
      where.name = { contains: keyword }
    }
    if (status !== undefined && status !== '') {
      where.status = status
    }

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).brand.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      }),
      (this.prisma as any).brand.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).brand.findUnique({ where: { id } })
  }

  async findByName(name: string): Promise<any | null> {
    return (this.prisma as any).brand.findUnique({ where: { name } })
  }

  async create(data: CreateBrandInput): Promise<any> {
    return (this.prisma as any).brand.create({ data })
  }

  async update(id: number, data: UpdateBrandInput): Promise<any | null> {
    const brand = await this.findById(id)
    if (!brand) return null
    return (this.prisma as any).brand.update({ where: { id }, data })
  }

  async remove(id: number): Promise<boolean> {
    const brand = await this.findById(id)
    if (!brand) return false
    await (this.prisma as any).brand.delete({ where: { id } })
    return true
  }
}
