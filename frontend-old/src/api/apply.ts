import { request } from '@/lib/request'
import type { Apply, PaginationParams, PageResult } from '@/types'

export interface ApplyQuery extends PaginationParams {
  type?: string
  userId?: number
  status?: string
}

export async function getApplyList(params: ApplyQuery): Promise<PageResult<Apply>> {
  return request.get('/applications', { params })
}

export async function getApplyById(id: number): Promise<Apply> {
  return request.get(`/applications/${id}`)
}

export async function createApply(data: {
  type: string
  title: string
  deviceId?: number
  accessoryId?: number
  quantity?: number
  reason?: string
}): Promise<Apply> {
  return request.post('/applications', data)
}

export async function approveApply(id: number, comment?: string): Promise<Apply> {
  return request.put(`/applications/${id}/approve`, { comment })
}

export async function rejectApply(id: number, comment?: string): Promise<Apply> {
  return request.put(`/applications/${id}/reject`, { comment })
}