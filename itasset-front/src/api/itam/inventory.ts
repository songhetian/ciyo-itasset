import request from '@/utils/http'

export interface InventoryTasksEntity extends Api.Common.BaseEntity {
  id: number
  taskNo: string
  name: string
  deptId: number
  creatorId: number
  status: string
  inventoryDate: string
  completeTime: string | null
  remark: string | null
}

export interface InventoryTasksVO {
  id: number
  taskNo: string
  name: string
  deptId: number
  deptName: string
  creatorId: number
  creatorName: string
  status: string
  statusDesc: string
  inventoryDate: string
  completeTime: string | null
  remark: string | null
  totalCount: number
  checkedCount: number
  normalCount: number
  shortageCount: number
  surplusCount: number
  createTime: string
}

export interface InventoryDetailsEntity {
  id: number
  taskId: number
  deviceId: number
  deviceNo: string
  deviceName: string
  result: string
  resultDesc: string
  checkTime: string | null
  checkerId: number | null
  checkerName: string | null
  remark: string | null
}

type InventoryTasksList = Api.Common.PaginatedResponse<InventoryTasksVO>

type InventoryTasksSearchParams = Partial<InventoryTasksEntity> & Api.Common.CommonSearchParams

/**
 * 获取盘点任务列表
 */
export function pageInventoryTasks(params: InventoryTasksSearchParams) {
  return request.get<InventoryTasksList>({
    url: '/itam/inventory/page',
    params
  })
}

/**
 * 获取盘点任务详情
 */
export function getInventoryTasks(id: number) {
  return request.get<InventoryTasksEntity>({
    url: `/itam/inventory/${id}`
  })
}

/**
 * 创建盘点任务
 */
export function addInventoryTasks(data: InventoryTasksEntity) {
  return request.post({
    url: '/itam/inventory/add',
    data
  })
}

/**
 * 开始盘点
 */
export function startInventoryTasks(id: number) {
  return request.post({
    url: `/itam/inventory/start/${id}`
  })
}

/**
 * 盘点设备
 */
export function checkInventoryTasks(taskId: number, deviceId: number, result: string, remark?: string) {
  return request.post({
    url: '/itam/inventory/check',
    params: { taskId, deviceId, result, remark }
  })
}

/**
 * 完成盘点
 */
export function completeInventoryTasks(id: number) {
  return request.post({
    url: `/itam/inventory/complete/${id}`
  })
}

/**
 * 获取盘点明细
 */
export function getInventoryDetails(taskId: number, current: number, size: number) {
  return request.get({
    url: `/itam/inventory/details/${taskId}`,
    params: { current, size }
  })
}
