import type { DictTypeResponse, CreateDictTypeInput, UpdateDictTypeInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { DictTypeRepository, DictTypeListQuery } from './repository.js'

export interface DictTypeListResponse {
  list: DictTypeResponse[]
  total: number
}

export class DictTypeService extends BaseService<any, DictTypeResponse> {
  constructor(repository: DictTypeRepository) {
    super(repository)
  }

  async getList(params: DictTypeListQuery): Promise<DictTypeListResponse> {
    const result = await (this.repository as DictTypeRepository).findAll(params)
    return {
      list: result.list.map(d => this.mapToDTO(d)),
      total: result.total
    }
  }

  async getByDictType(dictType: string): Promise<DictTypeResponse | null> {
    const entity = await (this.repository as DictTypeRepository).findByDictType(dictType)
    return entity ? this.mapToDTO(entity) : null
  }

  mapToDTO(dictType: any): DictTypeResponse {
    return {
      id: dictType.id,
      dictName: dictType.dictName,
      dictType: dictType.dictType,
      status: dictType.status,
      createTime: dictType.createTime ?? null,
      createBy: dictType.createBy ?? null,
      updateTime: dictType.updateTime ?? null,
      updateBy: dictType.updateBy ?? null,
      remark: dictType.remark ?? null
    }
  }
}
