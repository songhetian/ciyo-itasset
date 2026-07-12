import type {
  ApplyListQuery, ApplyListResponse, ApplyResponse,
  CreateApplyInput, ApproveApplyInput, RejectApplyInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { ApplyRepository } from './repository.js'
import { BusinessError } from '../../lib/errors.js'
import { structuredLog } from '../../lib/logger.js'
import type { FastifyBaseLogger } from 'fastify'
import { ApplyStatus, ApplyType, AssetType } from '@ciyo/shared'
import { generateCode } from '../../lib/code-generator.js'

export class ApplyService extends BaseService<any, ApplyResponse> {
  constructor(
    repository: ApplyRepository,
    private logger?: FastifyBaseLogger
  ) {
    super(repository)
  }

  async getList(params: ApplyListQuery): Promise<ApplyListResponse> {
    return this.paginate(params, p => (this.repository as ApplyRepository).findAll(p))
  }

  mapToDTO(a: any): ApplyResponse {
    return {
      id: a.id,
      applyNo: a.applyNo,
      applyType: a.applyType,
      assetId: a.assetId ?? null,
      assetType: a.assetType ?? null,
      applicantId: a.applicantId,
      applicantDeptId: a.applicantDeptId ?? null,
      description: a.description ?? null,
      quantity: a.quantity,
      status: a.status,
      approverId: a.approverId ?? null,
      approvalTime: a.approvalTime ?? null,
      approvalNote: a.approvalNote ?? null,
      createdAt: a.createTime,
      updatedAt: a.updateTime
    }
  }

  async createApplication(input: CreateApplyInput, applicantId: number, applicantDeptId?: number): Promise<ApplyResponse> {
    const repo = this.repository as ApplyRepository

    // 校验资产存在
    if (input.applyType === ApplyType.DEVICE || input.assetType === AssetType.DEVICE) {
      const device = await repo.findDeviceById(input.assetId)
      if (!device) {
        throw new BusinessError(400, `设备不存在: ${input.assetId}`)
      }
    } else if (input.applyType === ApplyType.ACCESSORY || input.assetType === AssetType.ACCESSORY) {
      const accessory = await repo.findAccessoryById(input.assetId)
      if (!accessory) {
        throw new BusinessError(400, `配件不存在: ${input.assetId}`)
      }
      if (accessory.quantity < input.quantity) {
        throw new BusinessError(400, `配件库存不足，当前库存: ${accessory.quantity}，申请数量: ${input.quantity}`)
      }
    } else if (input.applyType === ApplyType.REPAIR) {
      // 维修申请需要校验设备存在
      const device = await repo.findDeviceById(input.assetId)
      if (!device) {
        throw new BusinessError(400, `设备不存在: ${input.assetId}`)
      }
    }

    let applyNo = input.applyNo
    if (!applyNo) {
      applyNo = await generateCode('apply', 'APL')
    }
    const apply = await repo.create({
      ...input,
      applyNo,
      assetType: input.assetType ?? input.applyType,
      applicantId,
      applicantDeptId,
      createBy: applicantId
    })

    structuredLog(this.logger!, 'info', 'ApplyService', 'create', '申请创建成功', {
      applyId: apply.id,
      applyNo,
      applyType: input.applyType,
      assetId: input.assetId,
      applicantId
    })

    return this.mapToDTO(apply)
  }

  async approve(id: number, input: ApproveApplyInput, approverId: number): Promise<ApplyResponse | null> {
    const existing = await this.repository.findById(id)
    if (!existing) return null

    if (existing.status !== ApplyStatus.PENDING) {
      throw new BusinessError(400, `申请状态不允许审批，当前状态: ${existing.status}`)
    }

    const repo = this.repository as ApplyRepository
    const result = await repo.approveApply(id, approverId, input.approvalNote ?? null, existing)

    structuredLog(this.logger!, 'info', 'ApplyService', 'approve', '申请审批通过', {
      applyId: id,
      applyType: existing.applyType,
      approverId,
      relatedRecordId: result.relatedRecord?.id
    })

    return result.apply ? this.mapToDTO(result.apply) : null
  }

  async reject(id: number, input: RejectApplyInput, approverId: number): Promise<ApplyResponse | null> {
    const existing = await this.repository.findById(id)
    if (!existing) return null

    if (existing.status !== ApplyStatus.PENDING) {
      throw new BusinessError(400, `申请状态不允许拒绝，当前状态: ${existing.status}`)
    }

    const repo = this.repository as ApplyRepository
    const apply = await repo.updateStatus(id, ApplyStatus.REJECTED, {
      approverId,
      approvalTime: new Date(),
      approvalNote: input.approvalNote ?? null,
      updateBy: approverId
    })

    structuredLog(this.logger!, 'info', 'ApplyService', 'reject', '申请已拒绝', {
      applyId: id,
      approverId,
      approvalNote: input.approvalNote
    })

    return apply ? this.mapToDTO(apply) : null
  }

  async complete(id: number): Promise<ApplyResponse | null> {
    const existing = await this.repository.findById(id)
    if (!existing) return null

    if (existing.status !== ApplyStatus.APPROVED) {
      throw new BusinessError(400, `申请状态不允许完成，当前状态: ${existing.status}`)
    }

    const repo = this.repository as ApplyRepository
    const apply = await repo.updateStatus(id, ApplyStatus.COMPLETED)

    structuredLog(this.logger!, 'info', 'ApplyService', 'complete', '申请已完成', {
      applyId: id
    })

    return apply ? this.mapToDTO(apply) : null
  }
}
