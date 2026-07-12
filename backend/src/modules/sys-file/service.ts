import type { SysFileResponse, SysFileListQuery, UploadFileInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { SysFileRepository } from './repository.js'

export interface SysFileListResponse {
  list: SysFileResponse[]
  total: number
}

export class SysFileService extends BaseService<any, SysFileResponse> {
  constructor(repository: SysFileRepository) {
    super(repository)
  }

  async getList(params: SysFileListQuery): Promise<SysFileListResponse> {
    const result = await (this.repository as SysFileRepository).findAll(params)
    return {
      list: result.list.map(f => this.mapToDTO(f)),
      total: result.total
    }
  }

  async upload(data: UploadFileInput & { createBy: number }): Promise<SysFileResponse> {
    const fileName = data.fileName || `${Date.now()}_${data.originName}`
    const filePath = data.filePath || `/uploads/${fileName}`
    const entity = await this.repository.create({
      ...data,
      fileName,
      filePath
    })
    return this.mapToDTO(entity)
  }

  mapToDTO(file: any): SysFileResponse {
    return {
      id: file.id,
      originName: file.originName ?? null,
      fileName: file.fileName ?? null,
      filePath: file.filePath ?? null,
      fileSize: file.fileSize ?? null,
      fileType: file.fileType ?? null,
      fileExt: file.fileExt ?? null,
      bucketName: file.bucketName ?? null,
      status: file.status ?? '0',
      createTime: file.createTime ?? null,
      updateTime: file.updateTime ?? null,
      createBy: file.createBy ?? null,
      updateBy: file.updateBy ?? null
    }
  }
}
