import { request } from '@/lib/request'
import type { Model, PaginationParams, PageResult } from '@/types'

export interface ModelQuery extends PaginationParams {
  keyword?: string
  brandId?: number
  categoryId?: number
}

export async function getModelList(params: ModelQuery): Promise<PageResult<Model>> {
  return request.get('/models', { params })
}

export async function getModelById(id: number): Promise<Model> {
  return request.get(`/models/${id}`)
}

export async function createModel(data: Omit<Model, 'id' | 'createTime' | 'updateTime'>): Promise<Model> {
  return request.post('/models', data)
}

export async function updateModel(id: number, data: Partial<Model>): Promise<Model> {
  return request.put(`/models/${id}`, data)
}

export async function deleteModel(id: number): Promise<void> {
  return request.delete(`/models/${id}`)
}