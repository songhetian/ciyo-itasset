import request from '@/utils/http'

export interface StocktakeItemsEntity {
  id?: number
  stocktakeId?: number
  deviceId?: number
  status?: string
  remark?: string
  scanTime?: string
}

export function pageStocktakeItems(params: any) {
  return request({
    url: '/itam/stocktake-items/page',
    method: 'get',
    params
  })
}

export function editStocktakeItems(id: number, data: any) {
  return request({
    url: `/itam/stocktake-items/${id}`,
    method: 'put',
    data
  })
}
