import type { AccessoryListQuery, AccessoryListResponse, AccessoryResponse, CreateAccessoryInput, UpdateAccessoryInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { AccessoryRepository } from './repository.js'

export class AccessoryService extends BaseService<any, AccessoryResponse> {
  constructor(repository: AccessoryRepository) {
    super(repository)
  }

  async getList(params: AccessoryListQuery): Promise<AccessoryListResponse> {
    return this.paginate(params, p => (this.repository as AccessoryRepository).findAll(p))
  }

  mapToDTO(accessory: any): AccessoryResponse {
    const brands = accessory.brands?.map((ab: any) => ({
      id: ab.brand?.id || ab.id,
      name: ab.brand?.name || ab.name
    })) || []

    return {
      id: accessory.id,
      name: accessory.name,
      assetNumber: accessory.assetNumber,
      categoryId: accessory.categoryId,
      specifications: accessory.specifications ?? null,
      quantity: accessory.quantity,
      minQuantity: accessory.minQuantity,
      serialNumber: accessory.serialNumber ?? null,
      description: accessory.description ?? null,
      status: accessory.status,
      brands,
      createdAt: accessory.createTime,
      updatedAt: accessory.updateTime
    }
  }
}
