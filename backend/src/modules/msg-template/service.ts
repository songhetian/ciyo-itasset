import type { MsgTemplateResponse, CreateMsgTemplateInput, UpdateMsgTemplateInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { MsgTemplateRepository, MsgTemplateListQuery } from './repository.js'
import { generateCode } from '../../lib/code-generator.js'

export interface MsgTemplateListResponse {
  list: MsgTemplateResponse[]
  total: number
}

export class MsgTemplateService extends BaseService<any, MsgTemplateResponse> {
  constructor(repository: MsgTemplateRepository) {
    super(repository)
  }

  async getList(params: MsgTemplateListQuery): Promise<MsgTemplateListResponse> {
    const result = await (this.repository as MsgTemplateRepository).findAll(params)
    return {
      list: result.list.map(item => this.mapToDTO(item)),
      total: result.total
    }
  }

  async create(data: CreateMsgTemplateInput & { createBy?: number }): Promise<MsgTemplateResponse> {
    let templateCode = data.templateCode
    if (!templateCode) {
      templateCode = await generateCode('msgTemplate', 'TPL')
    }
    const existing = await (this.repository as MsgTemplateRepository).findByTemplateCode(templateCode)
    if (existing) {
      throw new Error('模板编码已存在')
    }
    const created = await this.repository.create({
      ...data,
      templateCode,
      createTime: new Date()
    })
    return this.mapToDTO(created)
  }

  async update(id: number, data: UpdateMsgTemplateInput & { updateBy?: number }): Promise<MsgTemplateResponse | null> {
    if (data.templateCode) {
      const existing = await (this.repository as MsgTemplateRepository).findByTemplateCode(data.templateCode)
      if (existing && existing.id !== id) {
        throw new Error('模板编码已存在')
      }
    }
    const updated = await this.repository.update(id, {
      ...data,
      updateTime: new Date()
    })
    return updated ? this.mapToDTO(updated) : null
  }

  mapToDTO(item: any): MsgTemplateResponse {
    return {
      id: item.id,
      templateName: item.templateName,
      templateCode: item.templateCode,
      templateContent: item.templateContent ?? null,
      templateType: item.templateType,
      status: item.status,
      createTime: item.createTime ?? null,
      updateTime: item.updateTime ?? null,
      createBy: item.createBy ?? null,
      updateBy: item.updateBy ?? null
    }
  }
}
