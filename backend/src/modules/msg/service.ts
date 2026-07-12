import type { MsgResponse, CreateMsgInput, UpdateMsgInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { MsgRepository, MsgListQuery } from './repository.js'

export interface MsgListResponse {
  list: MsgResponse[]
  total: number
}

export class MsgService extends BaseService<any, MsgResponse> {
  constructor(repository: MsgRepository) {
    super(repository)
  }

  async getList(params: MsgListQuery): Promise<MsgListResponse> {
    const result = await (this.repository as MsgRepository).findAll(params)
    return {
      list: result.list.map(item => this.mapToDTO(item)),
      total: result.total
    }
  }

  async create(data: CreateMsgInput & { createBy?: number }): Promise<MsgResponse> {
    const created = await this.repository.create({
      ...data,
      createTime: new Date(),
      sendNum: 0
    })
    return this.mapToDTO(created)
  }

  async update(id: number, data: UpdateMsgInput & { updateBy?: number }): Promise<MsgResponse | null> {
    const updated = await this.repository.update(id, {
      ...data,
      updateTime: new Date()
    })
    return updated ? this.mapToDTO(updated) : null
  }

  mapToDTO(item: any): MsgResponse {
    return {
      id: item.id,
      msgId: item.msgId ?? null,
      title: item.title ?? null,
      content: item.content ?? null,
      msgParams: item.msgParams ?? null,
      receiver: item.receiver ?? null,
      result: item.result ?? null,
      sendNum: item.sendNum ?? 0,
      type: item.type ?? null,
      sendStatus: item.sendStatus,
      sendTime: item.sendTime ?? null,
      remark: item.remark ?? null,
      createTime: item.createTime ?? null,
      createBy: item.createBy ?? null
    }
  }
}
