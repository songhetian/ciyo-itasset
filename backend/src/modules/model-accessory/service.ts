import type { ModelAccessoryListQuery, ModelAccessoryListResponse, ModelAccessoryResponse } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { ModelAccessoryRepository } from './repository.js'

export class ModelAccessoryService extends BaseService<any, ModelAccessoryResponse> {
  constructor(repository: ModelAccessoryRepository) {
    super(repository)
  }

  async getList(params: ModelAccessoryListQuery): Promise<ModelAccessoryListResponse> {
    return this.paginate(params, p => (this.repository as ModelAccessoryRepository).findAll(p))
  }

  mapToDTO(entity: any): ModelAccessoryResponse {
    return {
      id: entity.id,
      modelId: entity.modelId,
      accessoryId: entity.accessoryId,
      quantity: entity.quantity ?? 1,
      model: entity.model ? {
        id: entity.model.id,
        name: entity.model.name
      } : undefined,
      accessory: entity.accessory ? {
        id: entity.accessory.id,
        name: entity.accessory.name,
        specifications: entity.accessory.specifications ?? null
      } : undefined,
      createTime: entity.createTime,
      updateTime: entity.updateTime ?? null
    }
  }
}