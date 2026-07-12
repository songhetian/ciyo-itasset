import type {
  FailureListQuery, FailureListResponse, FailureResponse,
  CreateFailureInput, ResolveFailureInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { FailureRepository } from './repository.js'
import { withTransaction } from '../../lib/transaction.js'
import { BusinessError } from '../../lib/errors.js'
import { structuredLog } from '../../lib/logger.js'
import type { FastifyBaseLogger } from 'fastify'
import { DeviceStatus, FaultStatus } from '@ciyo/shared'

export class FailureService extends BaseService<any, FailureResponse> {
  constructor(
    repository: FailureRepository,
    private logger?: FastifyBaseLogger
  ) {
    super(repository)
  }

  async getList(params: FailureListQuery): Promise<FailureListResponse> {
    return this.paginate(params, p => (this.repository as FailureRepository).findAll(p))
  }

  mapToDTO(f: any): FailureResponse {
    return {
      id: f.id,
      deviceId: f.deviceId,
      deviceNo: f.device?.deviceNo ?? null,
      deviceName: f.device?.name ?? null,
      failureName: f.failureName,
      failureDescription: f.failureDescription ?? null,
      failureDate: f.failureDate,
      status: f.status,
      reportedBy: f.reportedBy ?? null,
      reportedName: f.reporter?.nickName ?? null,
      resolvedBy: f.resolvedBy ?? null,
      resolvedName: f.resolver?.nickName ?? null,
      resolvedDate: f.resolvedDate ?? null,
      createdAt: f.createTime,
      updatedAt: f.updateTime
    }
  }

  async create(input: CreateFailureInput, reportedBy: number): Promise<FailureResponse> {
    const device = await (this.repository as FailureRepository).findDeviceById(input.deviceId)
    if (!device) {
      throw new BusinessError(400, `设备不存在: ${input.deviceId}`)
    }

    if (device.assetStatus === DeviceStatus.SCRAPPED) {
      throw new BusinessError(400, '已报废设备不能上报故障')
    }

    // 事务包裹：故障记录创建 + 设备状态变更
    const failure = await (this.repository as FailureRepository).createFailure(
      input,
      reportedBy,
      DeviceStatus.REPAIRING
    )

    structuredLog(this.logger!, 'info', 'FailureService', 'create', '故障上报成功', {
      failureId: failure.id,
      deviceId: input.deviceId,
      failureName: input.failureName,
      reportedBy
    })

    return this.mapToDTO(failure)
  }

  async process(id: number): Promise<FailureResponse | null> {
    const failure = await (this.repository as FailureRepository).updateStatus(id, FaultStatus.PROCESSING)
    return failure ? this.mapToDTO(failure) : null
  }

  async resolve(id: number, resolvedBy: number): Promise<FailureResponse | null> {
    const existing = await this.repository.findById(id)
    if (!existing) return null

    if (existing.status !== FaultStatus.PROCESSING) {
      throw new BusinessError(400, `故障状态不允许处理，当前状态: ${existing.status}`)
    }

    const { deviceId } = existing
    await (this.repository as FailureRepository).resolveFailure(id, resolvedBy, deviceId)

    structuredLog(this.logger!, 'info', 'FailureService', 'resolve', '故障处理完成', {
      failureId: id,
      deviceId,
      resolvedBy
    })

    const failure = await this.repository.findById(id)
    return failure ? this.mapToDTO(failure) : null
  }
}
