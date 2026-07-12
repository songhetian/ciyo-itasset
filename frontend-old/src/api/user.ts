import { request } from '@/lib/request'
import type { UserInfo, PaginationParams, PageResult } from '@/types'

export interface UserQuery extends PaginationParams {
  keyword?: string
  deptId?: number
}

export async function getUserList(params: UserQuery): Promise<PageResult<UserInfo>> {
  return request.get('/users', { params })
}

export async function getUserById(id: number): Promise<UserInfo> {
  return request.get(`/users/${id}`)
}

export async function createUser(data: Omit<UserInfo, 'id' | 'token'>): Promise<UserInfo> {
  return request.post('/users', data)
}

export async function updateUser(id: number, data: Partial<UserInfo>): Promise<UserInfo> {
  return request.put(`/users/${id}`, data)
}

export async function deleteUser(id: number): Promise<void> {
  return request.delete(`/users/${id}`)
}