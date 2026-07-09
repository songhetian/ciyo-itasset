import request from '@/utils/http'

export interface RepairsEntity extends Api.Common.BaseEntity {
  id: number
  repairNo: string
  deviceId: number
  faultId: number | null
  repairType: string
  applicantId: number
  description: string
  repairDate: string
  repairmanId: number | null
  status: string
  repairCost: string | null
  resultDesc: string | null
  completeTime: string | null
  remark: string | null
}

export interface RepairsVO {
  id: number
  repairNo: string
  deviceId: number
  deviceName: string
  deviceNo: string
  faultId: number | null
  repairType: string
  applicantId: number
  applicantName: string
  description: string
  repairDate: string
  repairmanId: number | null
  repairmanName: string | null
  status: string
  statusDesc: string
  repairCost: string | null
  resultDesc: string | null
  completeTime: string | null
  remark: string | null
  createTime: string
}

type RepairsList = Api.Common.PaginatedResponse<RepairsVO>

type RepairsSearchParams = Partial<RepairsEntity> & Api.Common.CommonSearchParams

/**
 * 获取维修单列表
 */
export function pageRepairs(params: RepairsSearchParams) {
  return request.get<RepairsList>({
    url: '/itam/repair/page',
    params
  })
}

/**
 * 获取维修单详情
 */
export function getRepairs(id: number) {
  return request.get<RepairsEntity>({
    url: `/itam/repair/${id}`
  })
}

/**
 * 创建维修单
 */
export function addRepairs(data: RepairsEntity) {
  return request.post({
    url: '/itam/repair/add',
    data
  })
}

/**
 * 开始维修
 */
export function startRepairs(id: number) {
  return request.post({
    url: `/itam/repair/start/${id}`
  })
}

/**
 * 完成维修
 */
export function completeRepairs(id: number, cost?: string, resultDesc?: string) {
  return request.post({
    url: `/itam/repair/complete/${id}`,
    params: { cost, resultDesc }
  })
}
