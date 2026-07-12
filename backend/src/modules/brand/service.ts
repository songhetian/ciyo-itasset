import type { BrandResponse, CreateBrandInput, UpdateBrandInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { BrandRepository, BrandListQuery } from './repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface BrandListResponse {
  list: BrandResponse[]
  total: number
}

export class BrandService extends BaseService<any, BrandResponse> {
  constructor(repository: BrandRepository) {
    super(repository)
  }

  async getList(params: BrandListQuery): Promise<BrandListResponse> {
    const result = await (this.repository as BrandRepository).findAll(params)
    return {
      list: result.list.map(b => this.mapToDTO(b)),
      total: result.total
    }
  }

  mapToDTO(brand: any): BrandResponse {
    return {
      id: brand.id,
      name: brand.name,
      description: brand.description ?? null,
      createTime: brand.createTime,
      updateTime: brand.updateTime ?? null,
      createBy: brand.createBy ?? null,
      updateBy: brand.updateBy ?? null
    }
  }
}