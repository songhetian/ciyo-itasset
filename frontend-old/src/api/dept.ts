import { request } from '@/lib/request'
import type { Dept, PaginationParams, PageResult } from '@/types'

export interface DeptQuery extends PaginationParams {
  keyword?: string
}

export async function getDeptList(params: DeptQuery): Promise<PageResult<Dept>> {
  return request.get('/depts', { params })
}

export async function getDeptById(id: number): Promise<Dept> {
  return request.get(`/depts/${id}`)
}

export async function createDept(data: Omit<Dept, 'id' | 'createTime' | 'updateTime'>): Promise<Dept> {
  return request.post('/depts', data)
}

export async function updateDept(id: number, data: Partial<Dept>): Promise<Dept> {
  return request.put(`/depts/${id}`, data)
}

export async function deleteDept(id: number): Promise<void> {
  return request.delete(`/depts/${id}`)
}