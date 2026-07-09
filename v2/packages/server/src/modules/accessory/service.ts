import type { AccessoryListQuery, AccessoryListResponse, AccessoryResponse, CreateAccessoryInput, UpdateAccessoryInput } from './schema.js'
import { AccessoryRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class AccessoryService {
  private accessoryRepository: AccessoryRepository

  constructor() {
    this.accessoryRepository = new AccessoryRepository(prisma as any)
  }

  async getList(params: AccessoryListQuery): Promise<AccessoryListResponse> {
    const { list, total } = await this.accessoryRepository.findAll(params)
    return {
      list: list.map(a => this.toResponse(a)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<AccessoryResponse | null> {
    const accessory = await this.accessoryRepository.findById(id)
    return accessory ? this.toResponse(accessory) : null
  }

  async create(input: CreateAccessoryInput): Promise<AccessoryResponse> {
    const accessory = await this.accessoryRepository.create(input)
    return this.toResponse(accessory)
  }

  async update(id: number, input: UpdateAccessoryInput): Promise<AccessoryResponse | null> {
    const accessory = await this.accessoryRepository.update(id, input)
    return accessory ? this.toResponse(accessory) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.accessoryRepository.remove(id)
  }

  private toResponse(accessory: any): AccessoryResponse {
    const brands = accessory.brands?.map((ab: any) => ({
      id: ab.brand?.id || ab.id,
      name: ab.brand?.name || ab.name
    })) || []

    return {
      id: accessory.id,
      name: accessory.name,
      assetNumber: accessory.assetNumber,
      categoryId: accessory.categoryId,
      specifications: accessory.specifications ?? null,
      quantity: accessory.quantity,
      minQuantity: accessory.minQuantity,
      serialNumber: accessory.serialNumber ?? null,
      description: accessory.description ?? null,
      status: accessory.status,
      brands,
      createdAt: accessory.createdAt,
      updatedAt: accessory.updatedAt
    }
  }
}
