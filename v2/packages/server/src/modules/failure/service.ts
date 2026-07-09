import type {
  FailureListQuery, FailureListResponse, FailureResponse,
  CreateFailureInput, ResolveFailureInput
} from './schema.js'
import { FailureRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class FailureService {
  private failureRepository: FailureRepository

  constructor() {
    this.failureRepository = new FailureRepository(prisma as any)
  }

  async getList(params: FailureListQuery): Promise<FailureListResponse> {
    const { list, total } = await this.failureRepository.findAll(params)
    return {
      list: list.map(f => this.toResponse(f)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<FailureResponse | null> {
    const failure = await this.failureRepository.findById(id)
    return failure ? this.toResponse(failure) : null
  }

  async create(input: CreateFailureInput, reportedBy: number): Promise<FailureResponse> {
    const failure = await this.failureRepository.create(input, reportedBy)
    // 设备状态 → maintenance
    await this.failureRepository.updateDeviceStatus(input.deviceId, 'maintenance')
    return this.toResponse(failure)
  }

  async process(id: number): Promise<FailureResponse | null> {
    const failure = await this.failureRepository.updateStatus(id, 'processing')
    return failure ? this.toResponse(failure) : null
  }

  async resolve(id: number, resolvedBy: number): Promise<FailureResponse | null> {
    const existing = await this.failureRepository.findById(id)
    if (!existing) return null

    const failure = await this.failureRepository.updateStatus(id, 'resolved', {
      resolvedBy,
      resolvedDate: new Date()
    })

    // 设备状态恢复 → using
    if (existing.deviceId) {
      await this.failureRepository.updateDeviceStatus(existing.deviceId, 'using')
    }

    return failure ? this.toResponse(failure) : null
  }

  private toResponse(f: any): FailureResponse {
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
      createdAt: f.createdAt,
      updatedAt: f.updatedAt
    }
  }
}
