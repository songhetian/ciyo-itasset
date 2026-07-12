import { request } from '@/lib/request'
import type { Maintenance, PaginationParams, PageResult } from '@/types'

export interface MaintenanceQuery extends PaginationParams {
  deviceId?: number
  status?: string
}

export async function getMaintenanceList(params: MaintenanceQuery): Promise<PageResult<Maintenance>> {
  return request.get('/maintenances', { params })
}

export async function getMaintenanceById(id: number): Promise<Maintenance> {
  return request.get(`/maintenances/${id}`)
}

export async function createMaintenance(data: {
  deviceId: number
  failureId?: number
  maintenanceType: string
  description?: string
}): Promise<Maintenance> {
  return request.post('/maintenances', data)
}

export async function completeMaintenance(id: number): Promise<Maintenance> {
  return request.put(`/maintenances/${id}/complete`)
}