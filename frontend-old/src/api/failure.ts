import { request } from '@/lib/request'
import type { Failure, PaginationParams, PageResult } from '@/types'

export interface FailureQuery extends PaginationParams {
  deviceId?: number
  status?: string
}

export async function getFailureList(params: FailureQuery): Promise<PageResult<Failure>> {
  return request.get('/failures', { params })
}

export async function getFailureById(id: number): Promise<Failure> {
  return request.get(`/failures/${id}`)
}

export async function createFailure(data: {
  deviceId: number
  failureName: string
  failureDescription?: string
  failureDate: string
}): Promise<Failure> {
  return request.post('/failures', data)
}

export async function processFailure(id: number): Promise<Failure> {
  return request.put(`/failures/${id}/process`)
}

export async function resolveFailure(id: number): Promise<Failure> {
  return request.put(`/failures/${id}/resolve`)
}