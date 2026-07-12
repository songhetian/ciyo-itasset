import type { CustomFieldResponse, CreateCustomFieldInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { CustomFieldRepository, CustomFieldListQuery } from './repository.js'
import { generateCode } from '../../lib/code-generator.js'

export interface CustomFieldListResponse {
  list: CustomFieldResponse[]
  total: number
}

export class CustomFieldService extends BaseService<any, CustomFieldResponse> {
  constructor(repository: CustomFieldRepository) {
    super(repository)
  }

  async getList(params: CustomFieldListQuery): Promise<CustomFieldListResponse> {
    const result = await (this.repository as CustomFieldRepository).findAll(params)
    return {
      list: result.list.map(item => this.mapToDTO(item)),
      total: result.total
    }
  }

  async create(data: CreateCustomFieldInput & { createBy?: number }): Promise<CustomFieldResponse> {
    let fieldKey = data.fieldKey
    if (!fieldKey) {
      fieldKey = await generateCode('customField', 'FLD')
    }
    const created = await this.repository.create({
      ...data,
      fieldKey,
      createTime: new Date()
    })
    return this.mapToDTO(created)
  }

  mapToDTO(item: any): CustomFieldResponse {
    return {
      id: item.id,
      formId: item.formId,
      fieldKey: item.fieldKey,
      fieldLabel: item.fieldLabel,
      fieldType: item.fieldType,
      fieldProps: item.fieldProps ?? null,
      fieldRules: item.fieldRules ?? null,
      fieldSort: item.fieldSort ?? 0,
      isRequired: item.isRequired ?? '0',
      isUnique: item.isUnique ?? '0',
      isSearch: item.isSearch ?? '0',
      isEdit: item.isEdit ?? '1',
      isShow: item.isShow ?? '1',
      createTime: item.createTime ?? null,
      updateTime: item.updateTime ?? null,
      createBy: item.createBy ?? null,
      updateBy: item.updateBy ?? null
    }
  }
}
