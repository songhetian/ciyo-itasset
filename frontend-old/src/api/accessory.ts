import { request } from '@/lib/request'
import type { Accessory, PaginationParams, PageResult } from '@/types'

export interface AccessoryQuery extends PaginationParams {
  keyword?: string
  categoryId?: number
  brandId?: number
}

export async function getAccessoryList(params: AccessoryQuery): Promise<PageResult<Accessory>> {
  return request.get('/accessories', { params })
}

export async function getAccessoryById(id: number): Promise<Accessory> {
  return request.get(`/accessories/${id}`)
}

export async function createAccessory(data: Omit<Accessory, 'id' | 'createTime' | 'updateTime'>): Promise<Accessory> {
  return request.post('/accessories', data)
}

export async function updateAccessory(id: number, data: Partial<Accessory>): Promise<Accessory> {
  return request.put(`/accessories/${id}`, data)
}

export async function deleteAccessory(id: number): Promise<void> {
  return request.delete(`/accessories/${id}`)
}