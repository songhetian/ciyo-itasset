import type { ModelListQuery, ModelListResponse, ModelResponse, CreateModelInput, UpdateModelInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { ModelRepository } from './repository.js'
import { generateCode } from '../../lib/code-generator.js'

export class ModelService extends BaseService<any, ModelResponse> {
  constructor(repository: ModelRepository) {
    super(repository)
  }

  async getList(params: ModelListQuery): Promise<ModelListResponse> {
    return this.paginate(params, p => (this.repository as ModelRepository).findAll(p))
  }

  mapToDTO(model: any): ModelResponse {
    const accessories = model.accessories?.filter((ma: any) => !ma.deleted).map((ma: any) => ({
      accessoryId: ma.accessoryId,
      quantity: ma.quantity,
      accessory: {
        id: ma.accessory?.id || ma.accessoryId,
        name: ma.accessory?.name || '',
        assetNumber: ma.accessory?.assetNumber || '',
        specifications: ma.accessory?.specifications ?? null
      }
    })) || []

    return {
      id: model.id,
      name: model.name,
      modelNumber: model.modelNumber ?? null,
      categoryId: model.categoryId,
      accessories,
      createTime: model.createTime || model.createdAt,
      updateTime: model.updateTime ?? model.updatedAt ?? null,
      createBy: model.createBy ?? null,
      updateBy: model.updateBy ?? null
    }
  }

  async create(data: CreateModelInput): Promise<ModelResponse> {
    const createData = { ...data }
    if (!createData.modelNumber) {
      createData.modelNumber = await generateCode('model', 'MDL')
    }
    if (!createData.name && createData.accessories) {
      createData.name = await this.generateModelName(createData.accessories)
    }
    const model = await this.repository.create(createData, {
      accessories: { include: { accessory: true } }
    })
    return this.mapToDTO(model)
  }

  async update(id: number, data: UpdateModelInput): Promise<ModelResponse | null> {
    const updateData: any = { ...data }
    if (!updateData.name && updateData.accessories) {
      updateData.name = await this.generateModelName(updateData.accessories)
    }
    const model = await this.repository.update(id, updateData, {
      accessories: { include: { accessory: true } }
    })
    return model ? this.mapToDTO(model) : null
  }

  private async generateModelName(accessories: Array<{ accessoryId: number; quantity: number }>): Promise<string> {
    const accessoryIds = accessories.map(item => item.accessoryId)
    const accessoryList = await (this.repository as ModelRepository).findAccessoriesByIds(accessoryIds)
    const accessoryMap = new Map(accessoryList.map((a: any) => [a.id, a]))

    const accessoryDetails = accessories.map(item => {
      const acc = accessoryMap.get(item.accessoryId)
      return { name: acc?.name || '未知配件', quantity: item.quantity }
    })

    return accessoryDetails
      .map(item => item.quantity > 1 ? `${item.name}×${item.quantity}` : item.name)
      .join(' + ')
  }
}
