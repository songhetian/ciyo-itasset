export interface Result<T = unknown> {
  code: number
  msg: string
  data: T
}

export interface PageResult<T = unknown> {
  list: T[]
  total: number
  pageNum: number
  pageSize: number
}

export interface PaginationParams {
  pageNum?: number
  pageSize?: number
}

export interface UserInfo {
  id: number
  userId?: number
  userName: string
  nickName: string
  deptId?: number
  deptName?: string
  token?: string
}

export interface Device {
  id: number
  name: string
  deviceNo: string
  modelId: number
  modelName?: string
  brandId: number
  brandName?: string
  categoryId: number
  categoryName?: string
  deptId?: number
  deptName?: string
  assetStatus: string
  purchaseDate: string
  price: number
  location?: string
  remark?: string
  createTime: string
  updateTime?: string
}

export interface Accessory {
  id: number
  name: string
  categoryId: number
  categoryName?: string
  brandId: number
  brandName?: string
  specifications?: string
  unit?: string
  quantity: number
  alertQuantity: number
  remark?: string
  createTime: string
  updateTime?: string
}

export interface Allocation {
  id: number
  deviceId?: number
  deviceNo?: string
  deviceName?: string
  accessoryId?: number
  accessoryName?: string
  type: string
  userId?: number
  userName?: string
  deptId?: number
  deptName?: string
  quantity?: number
  allocateTime: string
  returnTime?: string
  status: string
  remark?: string
  createTime: string
}

export interface Apply {
  id: number
  type: string
  title: string
  deviceId?: number
  deviceNo?: string
  deviceName?: string
  accessoryId?: number
  accessoryName?: string
  quantity?: number
  userId: number
  userName?: string
  deptId?: number
  deptName?: string
  reason?: string
  status: string
  approverId?: number
  approverName?: string
  approveTime?: string
  approveComment?: string
  createTime: string
  updateTime?: string
}

export interface Failure {
  id: number
  deviceId: number
  deviceNo?: string
  deviceName?: string
  failureName: string
  failureDescription?: string
  failureDate: string
  status: string
  reportedBy?: number
  reportedName?: string
  resolvedBy?: number
  resolvedName?: string
  resolvedDate?: string
  createdAt: string
  updatedAt?: string
}

export interface Maintenance {
  id: number
  deviceId: number
  deviceNo?: string
  deviceName?: string
  failureId?: number
  failureName?: string
  maintenanceType: string
  description?: string
  status: string
  assigneeId?: number
  assigneeName?: string
  completeTime?: string
  createdAt: string
  updatedAt?: string
}

export interface Stocktake {
  id: number
  name: string
  deptId?: number
  deptName?: string
  categoryId?: number
  status: string
  managerId?: number
  managerName?: string
  startDate?: string
  endDate?: string
  items?: StocktakeItem[]
  createdAt: string
  updatedAt?: string
}

export interface StocktakeItem {
  id: number
  stocktakeId: number
  assetId: number
  deviceNo?: string
  deviceName?: string
  status: string
  scannedBy?: number
  scannedAt?: string
}

export interface Brand {
  id: number
  name: string
  logo?: string
  remark?: string
  createTime: string
  updateTime?: string
}

export interface Category {
  id: number
  name: string
  type: string
  parentId?: number
  remark?: string
  createTime: string
  updateTime?: string
}

export interface Model {
  id: number
  name: string
  brandId: number
  brandName?: string
  categoryId: number
  categoryName?: string
  specs?: string
  remark?: string
  createTime: string
  updateTime?: string
}

export interface Dept {
  id: number
  name: string
  parentId?: number
  leaderId?: number
  leaderName?: string
  sortOrder?: number
  remark?: string
  createTime: string
  updateTime?: string
}

export interface Role {
  id: number
  name: string
  code: string
  remark?: string
  createTime: string
  updateTime?: string
}

export interface StatsData {
  totalDevices: number
  totalAccessories: number
  totalAllocations: number
  pendingFailures: number
  pendingMaintenances: number
  pendingApplies: number
  deviceByStatus: { status: string; count: number }[]
  deviceByCategory: { category: string; count: number }[]
  failureTrend: { date: string; count: number }[]
  maintenanceTrend: { date: string; count: number }[]
}