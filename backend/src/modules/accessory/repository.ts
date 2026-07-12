import { Prisma, type PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { AccessoryListQuery, CreateAccessoryInput, UpdateAccessoryInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { IAccessoryRepository } from '../../lib/interfaces.js'

export class AccessoryRepository extends BaseRepository<any> implements IAccessoryRepository {
  constructor(prisma: PrismaClient) {
    super(prisma, 'accessory', { field: 'deleted', activeValue: false, removedValue: true })
  }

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
      where.brands = { some: { brandId } }
    }
    if (status !== undefined && status !== '') {
      where.status = status
    }
    if (lowStock === 'true') {
      where.quantity = { lt: Prisma.sql`minQuantity` }
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' },
      include: {
        brands: { include: { brand: true } }
      }
    })
  }

  async findByAssetNumber(assetNumber: string): Promise<any | null> {
    return this.delegate.findUnique({
      where: this.buildWhere({ assetNumber })
    })
  }

  async create(data: CreateAccessoryInput): Promise<any> {
    const { brandIds, ...rest } = data
    const createData: any = { ...rest }
    if (brandIds && brandIds.length > 0) {
      createData.brands = { create: brandIds.map((brandId: number) => ({ brandId })) }
    }
    return super.create(createData, {
      brands: { include: { brand: true } }
    })
  }

  async update(id: number, data: UpdateAccessoryInput): Promise<any | null> {
    const { brandIds, ...rest } = data
    const updateData: any = { ...rest }
    if (brandIds !== undefined) {
      updateData.brands = {
        updateMany: { where: { deleted: false }, data: { deleted: true } },
        create: brandIds.map((brandId: number) => ({ brandId }))
      }
    }
    return super.update(id, updateData, {
      brands: { include: { brand: true } }
    })
  }

  async findByIds(ids: number[]): Promise<any[]> {
    return this.delegate.findMany({
      where: this.buildWhere({ id: { in: ids } }),
      select: { id: true, name: true }
    })
  }
}
