import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { ModelListQuery, CreateModelInput, UpdateModelInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import type { IModelRepository, IAccessoryRepository } from '../../lib/interfaces.js'

export class ModelRepository extends BaseRepository<any> implements IModelRepository {
  constructor(
    prisma: PrismaClient,
    private accessoryRepository?: IAccessoryRepository
  ) {
    super(prisma, 'model', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: ModelListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, categoryId } = params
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
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' },
      include: {
        accessories: { where: { deleted: false }, include: { accessory: true } }
      }
    })
  }

  async create(data: CreateModelInput): Promise<any> {
    const { accessories, ...rest } = data as any
    const createData: any = { ...rest }
    if (accessories && accessories.length > 0) {
      createData.accessories = {
        create: accessories.map((item: any) => ({
          accessoryId: item.accessoryId,
          quantity: item.quantity
        }))
      }
    }
    return super.create(createData, {
      accessories: { where: { deleted: false }, include: { accessory: true } }
    })
  }

  async update(id: number, data: UpdateModelInput): Promise<any | null> {
    const { accessories, ...rest } = data as any
    const updateData: any = { ...rest }
    if (accessories !== undefined) {
      updateData.accessories = {
        deleteMany: { deleted: false },
        create: accessories.map((item: any) => ({
          accessoryId: item.accessoryId,
          quantity: item.quantity
        }))
      }
    }
    return super.update(id, updateData, {
      accessories: { where: { deleted: false }, include: { accessory: true } }
    })
  }

  async findByModelNumber(modelNumber: string): Promise<any | null> {
    return this.delegate.findUnique({
      where: this.buildWhere({ modelNumber })
    })
  }

  async findAccessoryById(id: number): Promise<any | null> {
    return this.accessoryRepository!.findById(id)
  }

  async findAccessoriesByIds(ids: number[]): Promise<any[]> {
    return this.accessoryRepository!.findByIds(ids)
  }
}
