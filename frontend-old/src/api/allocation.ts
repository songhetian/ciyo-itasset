import { request } from '@/lib/request'
import type { Allocation, PaginationParams, PageResult } from '@/types'

export interface AllocationQuery extends PaginationParams {
  deviceId?: number
  accessoryId?: number
  userId?: number
  type?: string
  status?: string
}

export async function getAllocationList(params: AllocationQuery): Promise<PageResult<Allocation>> {
  return request.get('/allocations', { params })
}

export async function getAllocationById(id: number): Promise<Allocation> {
  return request.get(`/allocations/${id}`)
}

export async function createAllocation(data: {
  deviceId?: number
  accessoryId?: number
  type: string
  userId?: number
  deptId?: number
  quantity?: number
  remark?: string
}): Promise<Allocation> {
  return request.post('/allocations', data)
}

export async function returnAllocation(id: number): Promise<Allocation> {
  return request.put(`/allocations/${id}/return`)
}