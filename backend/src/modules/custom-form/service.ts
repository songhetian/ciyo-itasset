import type { CustomFormResponse, CreateCustomFormInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { CustomFormRepository, CustomFormListQuery } from './repository.js'
import { generateCode } from '../../lib/code-generator.js'

export interface CustomFormListResponse {
  list: CustomFormResponse[]
  total: number
}

export class CustomFormService extends BaseService<any, CustomFormResponse> {
  constructor(repository: CustomFormRepository) {
    super(repository)
  }

  async getList(params: CustomFormListQuery): Promise<CustomFormListResponse> {
    const result = await (this.repository as CustomFormRepository).findAll(params)
    return {
      list: result.list.map(item => this.mapToDTO(item)),
      total: result.total
    }
  }

  async create(data: CreateCustomFormInput & { createBy?: number }): Promise<CustomFormResponse> {
    let formCode = data.formCode
    if (!formCode) {
      formCode = await generateCode('customForm', 'FRM')
    }
    const created = await this.repository.create({
      ...data,
      formCode,
      createTime: new Date()
    })
    return this.mapToDTO(created)
  }

  mapToDTO(item: any): CustomFormResponse {
    return {
      id: item.id,
      formName: item.formName,
      formCode: item.formCode,
      formType: item.formType ?? null,
      status: item.status ?? '0',
      createTime: item.createTime ?? null,
      updateTime: item.updateTime ?? null,
      createBy: item.createBy ?? null,
      updateBy: item.updateBy ?? null
    }
  }
}
