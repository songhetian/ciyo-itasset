import request from '@/utils/http'

export interface ApplicationsEntity extends Api.Common.BaseEntity {
  id: number
  applyNo: string
  applyType: string
  itemType: string
  itemId: number
  quantity: number
  applicantId: number
  approverId: number | null
  approvalTime: string | null
  status: string
  reason: string
  approvalRemark: string | null
}

export interface ApplicationsVO {
  id: number
  applyNo: string
  applyType: string
  applyTypeDesc: string
  itemType: string
  itemTypeDesc: string
  itemId: number
  quantity: number
  applicantId: number
  applicantName: string
  approverId: number | null
  approverName: string | null
  approvalTime: string | null
  status: string
  statusDesc: string
  reason: string
  approvalRemark: string | null
  createTime: string
}

type ApplicationsList = Api.Common.PaginatedResponse<ApplicationsVO>

type ApplicationsSearchParams = Partial<ApplicationsEntity> & Api.Common.CommonSearchParams

/**
 * 获取申请单列表
 */
export function pageApplications(params: ApplicationsSearchParams) {
  return request.get<ApplicationsList>({
    url: '/itam/apply/page',
    params
  })
}

/**
 * 获取申请单详情
 */
export function getApplications(id: number) {
  return request.get<ApplicationsEntity>({
    url: `/itam/apply/${id}`
  })
}

/**
 * 创建申请单
 */
export function addApplications(data: ApplicationsEntity) {
  return request.post({
    url: '/itam/apply/add',
    data
  })
}

/**
 * 审批通过
 */
export function approveApplications(id: number, remark?: string) {
  return request.post({
    url: `/itam/apply/approve/${id}`,
    params: { remark }
  })
}

/**
 * 审批拒绝
 */
export function rejectApplications(id: number, remark?: string) {
  return request.post({
    url: `/itam/apply/reject/${id}`,
    params: { remark }
  })
}
