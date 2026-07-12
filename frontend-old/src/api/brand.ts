import { request } from '@/lib/request'
import type { Brand, PaginationParams, PageResult } from '@/types'

export interface BrandQuery extends PaginationParams {
  keyword?: string
}

export async function getBrandList(params: BrandQuery): Promise<PageResult<Brand>> {
  return request.get('/brands', { params })
}

export async function getBrandById(id: number): Promise<Brand> {
  return request.get(`/brands/${id}`)
}

export async function createBrand(data: Omit<Brand, 'id' | 'createTime' | 'updateTime'>): Promise<Brand> {
  return request.post('/brands', data)
}

export async function updateBrand(id: number, data: Partial<Brand>): Promise<Brand> {
  return request.put(`/brands/${id}`, data)
}

export async function deleteBrand(id: number): Promise<void> {
  return request.delete(`/brands/${id}`)
}