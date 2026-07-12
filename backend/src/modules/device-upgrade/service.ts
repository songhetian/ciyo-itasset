import type {
  DeviceUpgradeListQuery, DeviceUpgradeListResponse, DeviceUpgradeResponse, CreateDeviceUpgradeInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { DeviceUpgradeRepository } from './repository.js'
import { BusinessError } from '../../lib/errors.js'
import { structuredLog } from '../../lib/logger.js'
import type { FastifyBaseLogger } from 'fastify'

export class DeviceUpgradeService extends BaseService<any, DeviceUpgradeResponse> {
  constructor(
    repository: DeviceUpgradeRepository,
    private logger?: FastifyBaseLogger
  ) {
    super(repository)
  }

  async getList(params: DeviceUpgradeListQuery): Promise<DeviceUpgradeListResponse> {
    return this.paginate(params, p => (this.repository as DeviceUpgradeRepository).findAll(p))
  }

  mapToDTO(u: any): DeviceUpgradeResponse {
    return {
      id: u.id,
      deviceId: u.deviceId,
      accessoryId: u.accessoryId,
      operationType: u.operationType,
      originalAccessoryId: u.originalAccessoryId ?? null,
      quantity: u.quantity,
      note: u.note ?? null,
      createdAt: u.createTime,
      updatedAt: u.updateTime
    }
  }

  async createUpgrade(input: CreateDeviceUpgradeInput, operatorId: number): Promise<DeviceUpgradeResponse> {
    const repo = this.repository as DeviceUpgradeRepository

    // REPLACE 操作需要 originalAccessoryId
    if (input.operationType === 'REPLACE' && !input.originalAccessoryId) {
      throw new BusinessError(400, '替换操作需要指定原配件ID (originalAccessoryId)')
    }

    const upgrade = await repo.performUpgrade({
      ...input,
      operatorId
    })

    structuredLog(this.logger!, 'info', 'DeviceUpgradeService', 'createUpgrade', '设备升级成功', {
      upgradeId: upgrade.id,
      deviceId: input.deviceId,
      accessoryId: input.accessoryId,
      operationType: input.operationType,
      operatorId
    })

    return this.mapToDTO(upgrade)
  }
}
