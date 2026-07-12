import type {
  AllocationListQuery, AllocationListResponse, AllocationResponse, CreateAllocationInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { AllocationRepository } from './repository.js'
import { BusinessError } from '../../lib/errors.js'
import { structuredLog } from '../../lib/logger.js'
import type { FastifyBaseLogger } from 'fastify'
import { AllocationStatus, AssetType } from '@ciyo/shared'

export class AllocationService extends BaseService<any, AllocationResponse> {
  constructor(
    repository: AllocationRepository,
    private logger?: FastifyBaseLogger
  ) {
    super(repository)
  }

  async getList(params: AllocationListQuery): Promise<AllocationListResponse> {
    return this.paginate(params, p => (this.repository as AllocationRepository).findAll(p))
  }

  mapToDTO(a: any): AllocationResponse {
    return {
      id: a.id,
      assetId: a.assetId,
      assetType: a.assetType,
      ownerId: a.ownerId ?? null,
      ownerType: a.ownerType,
      quantity: a.quantity,
      allocationDate: a.allocationDate,
      expectedReturnDate: a.expectedReturnDate ?? null,
      returnDate: a.returnDate ?? null,
      status: a.status,
      note: a.note ?? null,
      createdAt: a.createTime,
      updatedAt: a.updateTime
    }
  }

  async allocate(input: CreateAllocationInput, operatorId: number): Promise<AllocationResponse> {
    const repo = this.repository as AllocationRepository

    // 校验资产存在
    if (input.assetType === AssetType.DEVICE) {
      const device = await repo.findDeviceById(input.assetId)
      if (!device) {
        throw new BusinessError(400, `设备不存在: ${input.assetId}`)
      }
    } else if (input.assetType === AssetType.ACCESSORY) {
      const accessory = await repo.findAccessoryById(input.assetId)
      if (!accessory) {
        throw new BusinessError(400, `配件不存在: ${input.assetId}`)
      }
      // active 状态需要校验库存是否充足
      if (input.status === AllocationStatus.ACTIVE && accessory.quantity < input.quantity) {
        throw new BusinessError(400, `配件库存不足，当前库存: ${accessory.quantity}，申请数量: ${input.quantity}`)
      }
    }

    const reduceStock = input.assetType === AssetType.ACCESSORY
    const allocation = await repo.allocateAsset(
      { ...input, createBy: operatorId },
      reduceStock
    )

    structuredLog(this.logger!, 'info', 'AllocationService', 'allocate', '资产分配成功', {
      allocationId: allocation.id,
      assetId: input.assetId,
      assetType: input.assetType,
      ownerId: input.ownerId,
      quantity: input.quantity,
      status: input.status
    })

    return this.mapToDTO(allocation)
  }

  async returnAsset(id: number): Promise<AllocationResponse | null> {
    const existing = await this.repository.findById(id)
    if (!existing) return null

    if (existing.status === AllocationStatus.RETURNED) {
      throw new BusinessError(400, '分配记录已归还，不能重复归还')
    }

    const restoreStock = existing.assetType === AssetType.ACCESSORY
    const allocation = await (this.repository as AllocationRepository).returnAllocation(id, restoreStock)

    if (allocation) {
      structuredLog(this.logger!, 'info', 'AllocationService', 'returnAsset', '资产归还成功', {
        allocationId: id,
        assetId: existing.assetId,
        assetType: existing.assetType,
        quantity: existing.quantity
      })
    }

    return allocation ? this.mapToDTO(allocation) : null
  }
}
