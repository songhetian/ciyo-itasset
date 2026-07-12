import type {
  DeviceListQuery, DeviceListResponse, DeviceResponse,
  CreateDeviceInput, UpdateDeviceInput, AllocateDeviceInput, UpgradeDeviceInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { DeviceRepository } from './repository.js'
import { withTransaction } from '../../lib/transaction.js'
import { BusinessError } from '../../lib/errors.js'
import { structuredLog } from '../../lib/logger.js'
import type { FastifyBaseLogger } from 'fastify'
import { DeviceStatus } from '@ciyo/shared'
import { generateCode } from '../../lib/code-generator.js'

export class DeviceService extends BaseService<any, DeviceResponse> {
  constructor(
    repository: DeviceRepository,
    private logger?: FastifyBaseLogger
  ) {
    super(repository)
  }

  async getList(params: DeviceListQuery): Promise<DeviceListResponse> {
    return this.paginate(params, p => (this.repository as DeviceRepository).findAll(p))
  }

  mapToDTO(device: any): DeviceResponse {
    const accessories = device.accessories?.map((da: any) => ({
      id: da.id,
      accessoryId: da.accessoryId,
      quantity: da.quantity,
      accessory: {
        id: da.accessory.id,
        name: da.accessory.name,
        assetNumber: da.accessory.assetNumber,
        specifications: da.accessory.specifications ?? null
      }
    })) || undefined

    return {
      id: device.id,
      deviceNo: device.deviceNo,
      name: device.name,
      serial: device.serialNumber ?? null,
      modelId: device.modelId,
      modelName: device.model?.name || device.modelName || '',
      categoryId: device.categoryId,
      assetStatus: device.assetStatus ?? device.assetsStatus,
      purchaseDate: device.purchaseDate ?? null,
      warrantyDate: device.warrantyDate ?? null,
      assignedTo: device.assignedTo ?? null,
      deptId: device.deptId ?? null,
      description: device.description ?? null,
      accessories,
      createdAt: device.createTime,
      updatedAt: device.updateTime
    }
  }

  async create(input: CreateDeviceInput): Promise<DeviceResponse> {
    const model = await (this.repository as DeviceRepository).findModelById(input.modelId)
    if (!model) {
      throw new BusinessError(400, `型号不存在: ${input.modelId}`)
    }

    let deviceNo = input.deviceNo
    if (!deviceNo) {
      deviceNo = await generateCode('device', 'DEV')
    }

    const existingDevice = await (this.repository as DeviceRepository).findByDeviceNo(deviceNo)
    if (existingDevice) {
      throw new BusinessError(409, `设备编号已存在: ${deviceNo}`)
    }

    const modelAccessories = model.accessories || []
    const device = await (this.repository as DeviceRepository).create({ ...input, deviceNo }, modelAccessories)

    structuredLog(this.logger!, 'info', 'DeviceService', 'create', '设备创建成功', {
      deviceId: device.id,
      deviceNo: device.deviceNo,
      modelId: input.modelId,
      categoryId: input.categoryId
    })

    return this.mapToDTO(device)
  }

  async allocate(id: number, input: AllocateDeviceInput): Promise<DeviceResponse | null> {
    const existing = await this.repository.findById(id)
    if (!existing) return null

    if (existing.assetStatus !== DeviceStatus.IN_STOCK) {
      throw new BusinessError(400, `设备当前状态不允许分配，当前状态: ${existing.assetStatus}`)
    }

    const device = await (this.repository as DeviceRepository).updateStatus(id, DeviceStatus.USING, {
      assignedTo: input.userId,
      deptId: input.deptId ?? undefined
    })
    return device ? this.mapToDTO(device) : null
  }

  async scrap(id: number, _reason?: string | null): Promise<DeviceResponse | null> {
    const device = await (this.repository as DeviceRepository).updateStatus(id, DeviceStatus.SCRAPPED)
    return device ? this.mapToDTO(device) : null
  }

  async upgrade(id: number, input: UpgradeDeviceInput, operatorId: number): Promise<{ success: boolean }> {
    const device = await this.repository.findById(id)
    if (!device) return { success: false }

    const { operationType, accessoryId, quantity, originalAccessoryId, note } = input

    await (this.repository as DeviceRepository).performUpgrade(id, {
      operationType,
      accessoryId,
      quantity,
      originalAccessoryId,
      note,
      operatorId
    })

    return { success: true }
  }
}
