import { request } from '@/lib/request'
import type { Category, PaginationParams, PageResult } from '@/types'

export interface CategoryQuery extends PaginationParams {
  keyword?: string
  type?: string
}

export async function getCategoryList(params: CategoryQuery): Promise<PageResult<Category>> {
  return request.get('/categories', { params })
}

export async function getCategoryById(id: number): Promise<Category> {
  return request.get(`/categories/${id}`)
}

export async function createCategory(data: Omit<Category, 'id' | 'createTime' | 'updateTime'>): Promise<Category> {
  return request.post('/categories', data)
}

export async function updateCategory(id: number, data: Partial<Category>): Promise<Category> {
  return request.put(`/categories/${id}`, data)
}

export async function deleteCategory(id: number): Promise<void> {
  return request.delete(`/categories/${id}`)
}