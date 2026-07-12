import type { DictDataResponse, CreateDictDataInput, UpdateDictDataInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { DictDataRepository, DictDataListQuery } from './repository.js'

export interface DictDataListResponse {
  list: DictDataResponse[]
  total: number
}

export class DictDataService extends BaseService<any, DictDataResponse> {
  constructor(repository: DictDataRepository) {
    super(repository)
  }

  async getList(params: DictDataListQuery): Promise<DictDataListResponse> {
    const result = await (this.repository as DictDataRepository).findAll(params)
    return {
      list: result.list.map(d => this.mapToDTO(d)),
      total: result.total
    }
  }

  async getByDictType(dictType: string): Promise<DictDataResponse[]> {
    const list = await (this.repository as DictDataRepository).findByDictType(dictType)
    return list.map(d => this.mapToDTO(d))
  }

  mapToDTO(dictData: any): DictDataResponse {
    return {
      id: dictData.id,
      dictSort: dictData.dictSort,
      dictLabel: dictData.dictLabel,
      dictValue: dictData.dictValue,
      dictType: dictData.dictType,
      cssClass: dictData.cssClass ?? null,
      listClass: dictData.listClass ?? null,
      isDefault: dictData.isDefault,
      status: dictData.status,
      createTime: dictData.createTime ?? null,
      createBy: dictData.createBy ?? null,
      updateTime: dictData.updateTime ?? null,
      updateBy: dictData.updateBy ?? null,
      remark: dictData.remark ?? null
    }
  }
}
