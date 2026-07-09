import type {
  StocktakeListQuery, StocktakeListResponse, StocktakeResponse,
  CreateStocktakeInput
} from './schema.js'
import { StocktakeRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class StocktakeService {
  private stocktakeRepository: StocktakeRepository

  constructor() {
    this.stocktakeRepository = new StocktakeRepository(prisma as any)
  }

  async getList(params: StocktakeListQuery): Promise<StocktakeListResponse> {
    const { list, total } = await this.stocktakeRepository.findAll(params)
    return {
      list: list.map(s => this.toResponse(s)),
      total, pageNum: params.pageNum, pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<StocktakeResponse | null> {
    const s = await this.stocktakeRepository.findById(id)
    return s ? this.toResponse(s) : null
  }

  async create(input: CreateStocktakeInput): Promise<StocktakeResponse> {
    // 按部门+分类查出设备，生成盘点明细
    const devices = await this.stocktakeRepository.findDevicesByDept(
      input.deptId, input.categoryId ?? undefined
    )
    const s = await this.stocktakeRepository.create(input, devices)
    return this.toResponse(s)
  }

  async scan(stocktakeId: number, deviceNo: string, scannedBy: number): Promise<any | null> {
    const stocktake = await this.stocktakeRepository.findById(stocktakeId)
    if (!stocktake) return null

    const device = await this.stocktakeRepository.findDeviceByNo(deviceNo)
    if (!device) return null

    return this.stocktakeRepository.scanItem(stocktakeId, device.id, scannedBy)
  }

  async close(id: number): Promise<StocktakeResponse | null> {
    const s = await this.stocktakeRepository.updateStatus(id, 'completed')
    return s ? this.toResponse(s) : null
  }

  private toResponse(s: any): StocktakeResponse {
    const items = s.items?.map((item: any) => ({
      id: item.id,
      stocktakeId: item.stocktakeId,
      assetId: item.assetId,
      deviceNo: item.device?.deviceNo ?? null,
      deviceName: item.device?.name ?? null,
      status: item.status,
      scannedBy: item.scannedBy ?? null,
      scannedAt: item.scannedAt ?? null
    })) || undefined

    return {
      id: s.id,
      name: s.name,
      deptId: s.deptId ?? null,
      deptName: s.dept?.name ?? null,
      categoryId: s.categoryId ?? null,
      status: s.status,
      managerId: s.managerId ?? null,
      managerName: s.manager?.nickName ?? null,
      startDate: s.startDate ?? null,
      endDate: s.endDate ?? null,
      items,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt
    }
  }
}
