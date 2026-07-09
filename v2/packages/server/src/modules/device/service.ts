import type {
  DeviceListQuery,
  DeviceListResponse,
  DeviceResponse,
  CreateDeviceInput,
  UpdateDeviceInput,
  AllocateDeviceInput,
  UpgradeDeviceInput
} from './schema.js'
import { DeviceRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class DeviceService {
  private deviceRepository: DeviceRepository

  constructor() {
    this.deviceRepository = new DeviceRepository(prisma as any)
  }

  async getList(params: DeviceListQuery): Promise<DeviceListResponse> {
    const { list, total } = await this.deviceRepository.findAll(params)
    return {
      list: list.map(d => this.toResponse(d)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<DeviceResponse | null> {
    const device = await this.deviceRepository.findById(id)
    return device ? this.toResponse(device) : null
  }

  async create(input: CreateDeviceInput): Promise<DeviceResponse> {
    const model = await this.deviceRepository.findModelById(input.modelId)
    const modelAccessories = model?.accessories || []
    const device = await this.deviceRepository.create(input, modelAccessories)
    return this.toResponse(device)
  }

  async update(id: number, input: UpdateDeviceInput): Promise<DeviceResponse | null> {
    const device = await this.deviceRepository.update(id, input)
    return device ? this.toResponse(device) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.deviceRepository.remove(id)
  }

  async allocate(id: number, input: AllocateDeviceInput): Promise<DeviceResponse | null> {
    const device = await this.deviceRepository.updateStatus(id, 'using', {
      assignedTo: input.userId,
      deptId: input.deptId ?? undefined
    })
    return device ? this.toResponse(device) : null
  }

  async scrap(id: number, _reason?: string | null): Promise<DeviceResponse | null> {
    const device = await this.deviceRepository.updateStatus(id, 'scrapped')
    return device ? this.toResponse(device) : null
  }

  async upgrade(id: number, input: UpgradeDeviceInput, operatorId: number): Promise<{ success: boolean }> {
    const device = await this.deviceRepository.findById(id)
    if (!device) return { success: false }

    const { operationType, accessoryId, quantity, originalAccessoryId, note } = input

    switch (operationType) {
      case 'ADD':
        await this.deviceRepository.addAccessory(id, accessoryId, quantity)
        break
      case 'REMOVE':
        await this.deviceRepository.removeAccessory(id, accessoryId)
        break
      case 'REPLACE':
        if (originalAccessoryId) {
          await this.deviceRepository.removeAccessory(id, originalAccessoryId)
        }
        await this.deviceRepository.addAccessory(id, accessoryId, quantity)
        break
    }

    await this.deviceRepository.recordUpgrade({
      deviceId: id,
      accessoryId,
      operationType,
      originalAccessoryId: originalAccessoryId ?? null,
      quantity,
      note: note ?? null,
      createBy: operatorId
    })

    return { success: true }
  }

  private toResponse(device: any): DeviceResponse {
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
      serial: device.serial ?? null,
      modelId: device.modelId,
      modelName: device.model?.name || device.modelName || '',
      categoryId: device.categoryId,
      assetStatus: device.assetStatus,
      purchaseDate: device.purchaseDate ?? null,
      warrantyDate: device.warrantyDate ?? null,
      assignedTo: device.assignedTo ?? null,
      deptId: device.deptId ?? null,
      description: device.description ?? null,
      accessories,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt
    }
  }
}
