import type { AnnouncementResponse, AnnouncementListQuery } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { AnnouncementRepository } from './repository.js'

export class AnnouncementService extends BaseService<any, AnnouncementResponse> {
  constructor(repository: AnnouncementRepository) {
    super(repository)
  }

  async getList(params: AnnouncementListQuery) {
    return this.paginate(params, p => (this.repository as AnnouncementRepository).findAll(p))
  }

  mapToDTO(announcement: any): AnnouncementResponse {
    return {
      id: announcement.id,
      title: announcement.title,
      content: announcement.content ?? null,
      startTime: announcement.startTime ?? null,
      endTime: announcement.endTime ?? null,
      sender: announcement.sender ?? null,
      priority: announcement.priority ?? null,
      msgCategory: announcement.msgCategory ?? null,
      msgType: announcement.msgType ?? null,
      sendStatus: announcement.sendStatus ?? null,
      sendTime: announcement.sendTime ?? null,
      cancelTime: announcement.cancelTime ?? null,
      userIds: announcement.userIds ?? null,
      busType: announcement.busType ?? null,
      busId: announcement.busId ?? null,
      openType: announcement.openType ?? 'default',
      openPage: announcement.openPage ?? null,
      msgAbstract: announcement.msgAbstract ?? null,
      createBy: announcement.createBy ?? null,
      createTime: announcement.createTime ?? null,
      updateBy: announcement.updateBy ?? null,
      updateTime: announcement.updateTime ?? null
    }
  }
}
