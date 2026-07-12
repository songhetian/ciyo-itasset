import type { DeviceAccessoryListQuery, DeviceAccessoryListResponse, DeviceAccessoryResponse } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { DeviceAccessoryRepository } from './repository.js'

export class DeviceAccessoryService extends BaseService<any, DeviceAccessoryResponse> {
  constructor(repository: DeviceAccessoryRepository) {
    super(repository)
  }

  async getList(params: DeviceAccessoryListQuery): Promise<DeviceAccessoryListResponse> {
    return this.paginate(params, p => (this.repository as DeviceAccessoryRepository).findAll(p))
  }

  mapToDTO(entity: any): DeviceAccessoryResponse {
    return {
      id: entity.id,
      deviceId: entity.deviceId,
      accessoryId: entity.accessoryId,
      quantity: entity.quantity ?? 1,
      device: entity.device ? {
        id: entity.device.id,
        name: entity.device.name,
        deviceNo: entity.device.deviceNo
      } : undefined,
      accessory: entity.accessory ? {
        id: entity.accessory.id,
        name: entity.accessory.name,
        specifications: entity.accessory.specifications ?? null
      } : undefined,
      createTime: entity.createTime,
      updateTime: entity.updateTime ?? null
    }
  }
}