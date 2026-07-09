import type { ModelListQuery, ModelListResponse, ModelResponse, CreateModelInput, UpdateModelInput } from './schema.js'
import { ModelRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class ModelService {
  private modelRepository: ModelRepository

  constructor() {
    this.modelRepository = new ModelRepository(prisma as any)
  }

  async getList(params: ModelListQuery): Promise<ModelListResponse> {
    const { list, total } = await this.modelRepository.findAll(params)
    return {
      list: list.map(m => this.toResponse(m)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<ModelResponse | null> {
    const model = await this.modelRepository.findById(id)
    return model ? this.toResponse(model) : null
  }

  async create(input: CreateModelInput): Promise<ModelResponse> {
    let data = { ...input }

    if (!data.name && data.accessories && data.accessories.length > 0) {
      data.name = await this.generateModelName(data.accessories)
    }

    const model = await this.modelRepository.create(data)
    return this.toResponse(model)
  }

  async update(id: number, input: UpdateModelInput): Promise<ModelResponse | null> {
    const model = await this.modelRepository.update(id, input)
    return model ? this.toResponse(model) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.modelRepository.remove(id)
  }

  private async generateModelName(accessories: Array<{ accessoryId: number; quantity: number }>): Promise<string> {
    const accessoryDetails = await Promise.all(
      accessories.map(async (item) => {
        const acc = await this.modelRepository.findAccessoryById(item.accessoryId)
        return { name: acc?.name || '未知配件', quantity: item.quantity }
      })
    )

    return accessoryDetails
      .map(item => item.quantity > 1 ? `${item.name}×${item.quantity}` : item.name)
      .join(' + ')
  }

  private toResponse(model: any): ModelResponse {
    const accessories = model.accessories?.map((ma: any) => ({
      accessoryId: ma.accessoryId,
      quantity: ma.quantity,
      accessory: {
        id: ma.accessory.id,
        name: ma.accessory.name,
        assetNumber: ma.accessory.assetNumber,
        specifications: ma.accessory.specifications ?? null
      }
    })) || []

    return {
      id: model.id,
      name: model.name,
      modelNumber: model.modelNumber,
      categoryId: model.categoryId,
      status: model.status,
      description: model.description ?? null,
      accessories,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt
    }
  }
}
