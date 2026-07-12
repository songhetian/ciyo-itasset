import type {
  StocktakeListQuery, StocktakeListResponse, StocktakeResponse,
  CreateStocktakeInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { StocktakeRepository } from './repository.js'
import { BusinessError } from '../../lib/errors.js'
import { InventoryStatus } from '@ciyo/shared'

export class StocktakeService extends BaseService<any, StocktakeResponse, StocktakeRepository> {
  constructor(repository: StocktakeRepository) {
    super(repository)
  }

  async getList(params: StocktakeListQuery): Promise<StocktakeListResponse> {
    return this.paginate(params, p => this.repo.findAll(p))
  }

  mapToDTO(s: any): StocktakeResponse {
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
      createdAt: s.createTime,
      updatedAt: s.updateTime
    }
  }

  async create(input: CreateStocktakeInput): Promise<StocktakeResponse> {
    // 按部门+分类查出设备，生成盘点明细
    const devices = await this.repo.findDevicesByDept(
      input.deptId, input.categoryId ?? undefined
    )
    const s = await this.repo.create(input, devices)
    return this.mapToDTO(s)
  }

  async scan(stocktakeId: number, deviceNo: string, scannedBy: number): Promise<any | null> {
    const stocktake = await this.repo.findById(stocktakeId)
    if (!stocktake) return null

    if (stocktake.status !== InventoryStatus.IN_PROGRESS) {
      throw new BusinessError(400, `盘点状态不允许扫描，当前状态: ${stocktake.status}`)
    }

    const device = await this.repo.findDeviceByNo(deviceNo)
    if (!device) {
      throw new BusinessError(400, `设备不存在: ${deviceNo}`)
    }

    return this.repo.scanItem(stocktakeId, device.id, scannedBy)
  }

  async close(id: number): Promise<StocktakeResponse | null> {
    const s = await this.repo.updateStatus(id, InventoryStatus.COMPLETED)
    return s ? this.mapToDTO(s) : null
  }
}
