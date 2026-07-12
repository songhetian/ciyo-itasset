import { request } from '@/lib/request'
import type { Stocktake, PaginationParams, PageResult } from '@/types'

export interface StocktakeQuery extends PaginationParams {
  deptId?: number
  status?: string
}

export async function getStocktakeList(params: StocktakeQuery): Promise<PageResult<Stocktake>> {
  return request.get('/stocktakes', { params })
}

export async function getStocktakeById(id: number): Promise<Stocktake> {
  return request.get(`/stocktakes/${id}`)
}

export async function createStocktake(data: {
  name: string
  deptId: number
  categoryId?: number
  managerId: number
  startDate: string
}): Promise<Stocktake> {
  return request.post('/stocktakes', data)
}

export async function scanStocktake(id: number, deviceNo: string): Promise<void> {
  return request.post(`/stocktakes/${id}/scan`, { deviceNo })
}

export async function closeStocktake(id: number): Promise<Stocktake> {
  return request.put(`/stocktakes/${id}/close`)
}