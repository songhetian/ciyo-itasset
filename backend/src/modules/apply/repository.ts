import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { ApplyListQuery, CreateApplyInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'
import { withTransaction } from '../../lib/transaction.js'
import { ApplyStatus, AllocationStatus, DeviceStatus } from '@ciyo/shared'

export class ApplyRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'apply', { field: 'deleted', activeValue: false, removedValue: true })
  }

  async findAll(params: ApplyListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, applyType, status, applicantId } = params
    const where: any = {}
    if (applyType) where.applyType = applyType
    if (status) where.status = status
    if (applicantId !== undefined) where.applicantId = applicantId
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findDeviceById(id: number): Promise<any | null> {
    return this.prisma.device.findUnique({ where: { id } })
  }

  async findAccessoryById(id: number): Promise<any | null> {
    return this.prisma.accessory.findUnique({ where: { id } })
  }

  async generateRepairNo(): Promise<string> {
    const date = new Date()
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
    return `REP-${dateStr}-${random}`
  }

  async generateApplyNo(): Promise<string> {
    const date = new Date()
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
    return `APP-${dateStr}-${random}`
  }

  async create(data: CreateApplyInput & { applicantId: number; applicantDeptId?: number; createBy: number; applyNo: string }): Promise<any> {
    return this.delegate.create({
      data: {
        applyNo: data.applyNo,
        applyType: data.applyType,
        assetId: data.assetId,
        assetType: data.assetType ?? data.applyType,
        applicantId: data.applicantId,
        applicantDeptId: data.applicantDeptId ?? null,
        description: data.description,
        quantity: data.quantity,
        status: ApplyStatus.PENDING,
        createBy: data.createBy
      }
    })
  }

  async updateStatus(id: number, status: string, extra: any = {}): Promise<any | null> {
    const existing = await this.findById(id)
    if (!existing) return null
    return this.delegate.update({
      where: { id },
      data: { status, ...extra }
    })
  }

  /**
   * 审批通过（事务包裹）：
   * - 更新申请状态为 approved
   * - 根据申请类型创建关联记录：
   *   - device/accessory → 创建 allocation 记录（配件会扣减库存）
   *   - repair → 创建 maintenance 记录（工单）
   */
  async approveApply(
    id: number,
    approverId: number,
    approvalNote: string | null,
    apply: any
  ): Promise<any> {
    return withTransaction(async (tx) => {
      await tx.apply.update({
        where: { id },
        data: {
          status: ApplyStatus.APPROVED,
          approverId,
          approvalTime: new Date(),
          approvalNote: approvalNote ?? null,
          updateBy: approverId
        }
      })

      let relatedRecord: any = null

      if (apply.applyType === 'repair') {
        // 维修申请 → 创建维修工单 + 变更设备状态为维修中
        relatedRecord = await tx.repair.create({
          data: {
            repairNo: await this.generateRepairNo(),
            deviceId: apply.assetId,
            faultId: null,
            repairType: 'OTHER',
            applicantId: apply.applicantId,
            repairDate: new Date(),
            status: 'pending',
            repairDescription: apply.description ?? null,
            createBy: approverId
          }
        })

        if (apply.assetId) {
          await tx.device.update({
            where: { id: apply.assetId },
            data: { assetsStatus: DeviceStatus.REPAIRING }
          })
        }
      } else {
        // 设备领用/配件申领 → 创建分配记录
        const reduceStock = apply.applyType === 'accessory'
        relatedRecord = await tx.allocation.create({
          data: {
            assetId: apply.assetId,
            assetType: apply.applyType,
            ownerId: apply.applicantId,
            ownerType: 'user',
            quantity: apply.quantity,
            status: AllocationStatus.ACTIVE,
            note: `申请审批自动分配: ${apply.applyNo}`,
            createBy: approverId
          }
        })

        // 配件申领 → 扣减库存
        if (reduceStock) {
          await tx.accessory.update({
            where: { id: apply.assetId },
            data: { quantity: { decrement: apply.quantity } }
          })
        }

        // 设备领用 → 变更设备状态为使用中
        if (apply.applyType === 'device' && apply.assetId) {
          await tx.device.update({
            where: { id: apply.assetId },
            data: { assetsStatus: DeviceStatus.USING }
          })
        }
      }

      return { apply: await this.findById(id), relatedRecord }
    })
  }
}
