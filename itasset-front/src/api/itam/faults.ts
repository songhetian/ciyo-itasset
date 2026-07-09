import request from '@/utils/http'

export interface FaultsEntity extends Api.Common.BaseEntity {
  id: number
  faultNo: string
  deviceId: number
  faultType: string
  description: string
  faultTime: string
  reporterId: number
  status: string
  handlerId: number | null
  handleTime: string | null
  handleResult: string | null
}

export interface FaultsVO {
  id: number
  faultNo: string
  deviceId: number
  deviceName: string
  deviceNo: string
  faultType: string
  description: string
  faultTime: string
  reporterId: number
  reporterName: string
  status: string
  statusDesc: string
  handlerId: number | null
  handlerName: string | null
  handleTime: string | null
  handleResult: string | null
  createTime: string
}

type FaultsList = Api.Common.PaginatedResponse<FaultsVO>

type FaultsSearchParams = Partial<FaultsEntity> & Api.Common.CommonSearchParams

/**
 * 获取故障单列表
 */
export function pageFaults(params: FaultsSearchParams) {
  return request.get<FaultsList>({
    url: '/itam/fault/page',
    params
  })
}

/**
 * 获取故障单详情
 */
export function getFaults(id: number) {
  return request.get<FaultsEntity>({
    url: `/itam/fault/${id}`
  })
}

/**
 * 上报故障
 */
export function addFaults(data: FaultsEntity) {
  return request.post({
    url: '/itam/fault/add',
    data
  })
}

/**
 * 处理故障
 */
export function handleFaults(id: number, result: string) {
  return request.post({
    url: `/itam/fault/handle/${id}`,
    params: { result }
  })
}

/**
 * 关闭故障
 */
export function closeFaults(id: number) {
  return request.post({
    url: `/itam/fault/close/${id}`
  })
}
