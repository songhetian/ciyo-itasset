import request from '@/utils/http'

export interface DeviceEntity extends Api.Common.BaseEntity {
  id?: number
  modelId: number
  categoryId?: number
  serial: string
  name: string
  purchaseDate?: string
  warrantyDate?: string
  description?: string
  deviceNo: string
  assignedTo?: number
  deptId?: number
  assetsStatus?: string
}

/**
 * 配件信息
 */
export interface AccessoryVO extends Api.Common.BaseEntity {
  id?: number
  name?: string
  assetNumber?: string
  categoryId?: number
  brandId?: number
  specifications?: string
  quantity?: number
  minQuantity?: number
  warrantyExpirationDate?: string
  serialNumber?: string
  description?: string
  categoryName?: string
}

/**
 * 型号信息
 */
export interface ModelVO extends Api.Common.BaseEntity {
  id?: number
  name?: string
  categoryId?: number
  modelNumber?: string
  description?: string
  categoryName?: string
}

/**
 * 设备详情VO（包含关联信息）
 */
export interface DeviceDetailVO extends DeviceEntity {
  assetsStatus?: string
  assetsStatusDesc?: string
  assignedTo?: number
  assignedToName?: string
  modelName?: string
  deleted?: number
  accessories?: AccessoryVO[]
  model?: ModelVO
}

type DeviceList = Api.Common.PaginatedResponse<DeviceEntity>

type DeviceSearchFields = {
  serial?: string
  name?: string
  deviceNo?: string
  categoryId?: number
  assetsStatus?: string
}

type DeviceSearchParams = DeviceSearchFields & Api.Common.CommonSearchParams

/**
 * 获取设备列表
 */
export function pageDevice(params: DeviceSearchParams) {
  return request.get<DeviceList>({
    url: '/itam/device/page',
    params
  })
}

/**
 * 获取设备列表
 */
export function listDevice(params: DeviceSearchFields) {
  return request.get<DeviceList>({
    url: '/itam/device/list',
    params
  })
}

/**
 * 获取设备详情
 * @param id
 */
export function getDevice(id: number): any {
  return request.get<DeviceEntity>({
    url: `/itam/device/${id}`
  })
}

/**
 * 获取设备详情（包含关联信息）
 * @param id
 */
export function getDeviceDetail(id: number) {
  return request.get<DeviceDetailVO>({
    url: `/itam/device/detail/${id}`
  })
}

/**
 * 根据设备编号获取设备详情（包含关联信息）
 * @param deviceNo
 */
export function getDeviceDetailByNo(deviceNo: string) {
  return request.get<DeviceDetailVO>({
    url: `/itam/device/scan/detail/${deviceNo}`
  })
}

/**
 * 根据设备编号获取该设备处于正在盘点中的任务
 * @param deviceNo
 */
export function getProcessingStocktakesByNo(deviceNo: string) {
  return request.get<any[]>({
    url: `/itam/device/scan/processing-stocktakes/${deviceNo}`
  })
}

/**
 * 创建设备
 * @param data
 */
export function addDevice(data: DeviceEntity) {
  return request.post({
    url: '/itam/device/add',
    data
  })
}

/**
 * 修改设备
 * @param data
 */
export function updateDevice(data: DeviceEntity) {
  return request.post({
    url: '/itam/device/update',
    data
  })
}

/**
 * 删除设备
 * @param id
 */
export function delDevice(id: number | number[]) {
  return request.post({
    url: `/itam/device/delete/${id}`
  })
}

/**
 * 导出设备
 */
export function exportDevice(query: DeviceSearchParams) {
  return request.get<Blob>({
    url: '/itam/device/export',
    responseType: 'blob',
    params: query
  })
}

export interface AllocateData {
  itemType: string
  itemId: number
  ownerType: string
  ownerId: number
  note?: string
}

/**
 * 分配设备
 */
export function allocateDevice(data: AllocateData) {
  return request.post({
    url: '/itam/device/allocate',
    data
  })
}

export interface AllocationEntity extends Api.Common.BaseEntity {
  id: number
  itemId: number
  itemType: string
  itemTypeDesc: string
  itemName: string
  ownerId: number
  ownerType: string
  ownerTypeDesc: string
  ownerName: string
  quantity: number
  status: string
  statusDesc: string
  assignDate: string
  returnDate: string | null
  note: string
}

/**
 * 获取分配列表
 */
export function pageAllocation(params: any) {
  return request.get<Api.Common.PaginatedResponse<AllocationEntity>>({
    url: '/itam/device/allocation/page',
    params
  })
}

/**
 * 报废设备
 */
export function scrappedDevice(ids: number[]) {
  return request.post({
    url: '/itam/device/scrap',
    data: { ids }
  })
}

/**
 * 恢复报废设备
 */
export function recoverDevice(ids: number[]) {
  return request.post({
    url: '/itam/device/recover',
    data: { ids }
  })
}

/**
 * 取消分配
 */
export function deallocateDevice(id: number) {
  return request.post({
    url: `/itam/device/deallocate/${id}`
  })
}

export interface DeviceSummaryVO {
  total: number
  expired: number
  scrapped: number
  soonToExpire: number
}

/**
 * 获取设备统计概要
 */
export function getDeviceSummary() {
  return request.get<DeviceSummaryVO>({
    url: '/itam/device/stats/summary'
  })
}

/**
 * 批量打印设备标签
 */
export function batchPrintDeviceLabels(ids: number[]) {
  return request.post<Blob>({
    url: '/itam/device/label/batch',
    responseType: 'blob',
    data: ids
  })
}
