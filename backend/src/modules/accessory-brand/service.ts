import type { AccessoryBrandListQuery, AccessoryBrandListResponse, AccessoryBrandResponse } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { AccessoryBrandRepository } from './repository.js'

export class AccessoryBrandService extends BaseService<any, AccessoryBrandResponse> {
  constructor(repository: AccessoryBrandRepository) {
    super(repository)
  }

  async getList(params: AccessoryBrandListQuery): Promise<AccessoryBrandListResponse> {
    return this.paginate(params, p => (this.repository as AccessoryBrandRepository).findAll(p))
  }

  mapToDTO(entity: any): AccessoryBrandResponse {
    return {
      id: entity.id,
      accessoryId: entity.accessoryId,
      brandId: entity.brandId,
      accessory: entity.accessory ? {
        id: entity.accessory.id,
        name: entity.accessory.name
      } : undefined,
      brand: entity.brand ? {
        id: entity.brand.id,
        name: entity.brand.name
      } : undefined,
      createTime: entity.createTime,
      updateTime: entity.updateTime ?? null
    }
  }
}