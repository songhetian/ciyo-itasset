import type { BrandListQuery, BrandListResponse, BrandResponse, CreateBrandInput, UpdateBrandInput } from './schema.js'
import { BrandRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class BrandService {
  private brandRepository: BrandRepository

  constructor() {
    this.brandRepository = new BrandRepository(prisma as any)
  }

  async getList(params: BrandListQuery): Promise<BrandListResponse> {
    const { list, total } = await this.brandRepository.findAll(params)
    return {
      list: list.map(b => this.toResponse(b)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<BrandResponse | null> {
    const brand = await this.brandRepository.findById(id)
    return brand ? this.toResponse(brand) : null
  }

  async create(input: CreateBrandInput): Promise<BrandResponse> {
    const brand = await this.brandRepository.create(input)
    return this.toResponse(brand)
  }

  async update(id: number, input: UpdateBrandInput): Promise<BrandResponse | null> {
    const brand = await this.brandRepository.update(id, input)
    return brand ? this.toResponse(brand) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.brandRepository.remove(id)
  }

  private toResponse(brand: any): BrandResponse {
    return {
      id: brand.id,
      name: brand.name,
      status: brand.status,
      remark: brand.remark ?? null,
      createdAt: brand.createdAt,
      updatedAt: brand.updatedAt
    }
  }
}
