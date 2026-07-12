import type { ConfigResponse, CreateConfigInput, UpdateConfigInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { ConfigRepository, ConfigListQuery } from './repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface ConfigListResponse {
  list: ConfigResponse[]
  total: number
}

export class ConfigService extends BaseService<any, ConfigResponse> {
  constructor(repository: ConfigRepository) {
    super(repository)
  }

  async getList(params: ConfigListQuery): Promise<ConfigListResponse> {
    const result = await (this.repository as ConfigRepository).findAll(params)
    return {
      list: result.list.map(c => this.mapToDTO(c)),
      total: result.total
    }
  }

  mapToDTO(config: any): ConfigResponse {
    return {
      id: config.id,
      configName: config.configName,
      configKey: config.configKey,
      configValue: config.configValue,
      configType: config.configType,
      createTime: config.createTime ?? null,
      updateTime: config.updateTime ?? null,
      createBy: config.createBy ?? null,
      updateBy: config.updateBy ?? null,
      remark: config.remark ?? null
    }
  }
}
