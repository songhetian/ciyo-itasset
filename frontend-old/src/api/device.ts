import { request } from '@/lib/request'
import type { Device, PaginationParams, PageResult } from '@/types'

export interface DeviceQuery extends PaginationParams {
  keyword?: string
  categoryId?: number
  brandId?: number
  deptId?: number
  assetStatus?: string
}

export async function getDeviceList(params: DeviceQuery): Promise<PageResult<Device>> {
  return request.get('/devices', { params })
}

export async function getDeviceById(id: number): Promise<Device> {
  return request.get(`/devices/${id}`)
}

export async function createDevice(data: Omit<Device, 'id' | 'createTime' | 'updateTime'>): Promise<Device> {
  return request.post('/devices', data)
}

export async function updateDevice(id: number, data: Partial<Device>): Promise<Device> {
  return request.put(`/devices/${id}`, data)
}

export async function deleteDevice(id: number): Promise<void> {
  return request.delete(`/devices/${id}`)
}