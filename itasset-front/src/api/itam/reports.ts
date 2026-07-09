import request from '@/utils/http'

/**
 * 摘要统计数据
 */
export interface SummaryData {
  totalAssetCount: number
  totalDevices: number
  totalAccessories: number
}

/**
 * 获取摘要统计
 */
export function getSummary() {
  return request.get<SummaryData>({
    url: '/itam/reports/summary'
  })
}
