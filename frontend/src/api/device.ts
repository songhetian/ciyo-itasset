import request from '../lib/request';
import type { Result } from '../lib/request';

export type DeviceStatus = 'in_use' | 'idle' | 'maintenance' | 'scrapped' | 'lent';

export interface Device {
  id: string;
  name: string;
  assetNo: string;
  category: string;
  brand: string;
  model: string;
  serialNumber: string;
  status: DeviceStatus;
  department: string;
  owner: string;
  purchaseDate: string;
  warrantyExpireDate: string;
  price: number;
  location: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDeviceRequest {
  name: string;
  assetNo: string;
  category: string;
  brand: string;
  model: string;
  serialNumber: string;
  status: DeviceStatus;
  department: string;
  owner: string;
  purchaseDate: string;
  warrantyExpireDate: string;
  price: number;
  location: string;
  description: string;
}

export type UpdateDeviceRequest = Partial<CreateDeviceRequest>;

export interface DeviceQueryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: DeviceStatus;
  department?: string;
  category?: string;
}

export interface DeviceListResult {
  list: Device[];
  total: number;
  page: number;
  pageSize: number;
}

export const DEVICE_API_ENDPOINTS = {
  list: '/devices',
  detail: '/devices',
  create: '/devices',
  update: '/devices',
  delete: '/devices',
} as const;

export const deviceApi = {
  getDevices(params?: DeviceQueryParams): Promise<Result<DeviceListResult>> {
    return request.get<DeviceListResult>(DEVICE_API_ENDPOINTS.list, { params });
  },

  getDeviceById(id: string): Promise<Result<Device>> {
    return request.get<Device>(`${DEVICE_API_ENDPOINTS.detail}/${id}`);
  },

  createDevice(data: CreateDeviceRequest): Promise<Result<Device>> {
    return request.post<Device>(DEVICE_API_ENDPOINTS.create, data);
  },

  updateDevice(id: string, data: UpdateDeviceRequest): Promise<Result<Device>> {
    return request.put<Device>(`${DEVICE_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteDevice(id: string): Promise<Result<void>> {
    return request.delete<void>(`${DEVICE_API_ENDPOINTS.delete}/${id}`);
  },

  scrapDevice(id: number, reason?: string): Promise<Result<Device>> {
    return request.post<Device>(`${DEVICE_API_ENDPOINTS.detail}/${id}/scrap`, reason ? { reason } : undefined);
  },
};
