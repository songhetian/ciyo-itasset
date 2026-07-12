import request from '../lib/request';
import type { Result } from '../lib/request';

export type DeviceStatus = 'in_stock' | 'using' | 'scrapped' | 'repairing';

export interface Device {
  id: number;
  name: string;
  deviceNo: string;
  categoryId: number;
  categoryName: string;
  brandId: number;
  brandName: string;
  modelId: number;
  modelName: string;
  serialNumber: string;
  assetStatus: DeviceStatus;
  deptId: number;
  deptName: string;
  assignedTo: number | null;
  assignedToName: string | null;
  purchaseDate: string | null;
  price: number | null;
  location: string | null;
  description: string | null;
  createTime: string;
  updateTime: string;
}

export interface CreateDeviceRequest {
  name: string;
  categoryId: number;
  brandId: number;
  modelId: number;
  serialNumber: string;
  deptId: number;
  purchaseDate?: string;
  price?: number;
  location?: string;
  description?: string;
}

export type UpdateDeviceRequest = Partial<CreateDeviceRequest>;

export interface DeviceQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  status?: DeviceStatus;
  deptId?: number;
  categoryId?: number;
}

export interface DeviceListResponse {
  list: Device[];
  total: number;
  pageNum: number;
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
  getDevices(params?: DeviceQueryParams): Promise<Result<DeviceListResponse>> {
    return request.get<DeviceListResponse>(DEVICE_API_ENDPOINTS.list, { params });
  },

  getDeviceById(id: number): Promise<Result<Device>> {
    return request.get<Device>(`${DEVICE_API_ENDPOINTS.detail}/${id}`);
  },

  createDevice(data: CreateDeviceRequest): Promise<Result<Device>> {
    return request.post<Device>(DEVICE_API_ENDPOINTS.create, data);
  },

  updateDevice(id: number, data: UpdateDeviceRequest): Promise<Result<Device>> {
    return request.put<Device>(`${DEVICE_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteDevice(id: number): Promise<Result<void>> {
    return request.delete<void>(`${DEVICE_API_ENDPOINTS.delete}/${id}`);
  },

  scrapDevice(id: number, reason?: string): Promise<Result<Device>> {
    return request.post<Device>(`${DEVICE_API_ENDPOINTS.detail}/${id}/scrap`, reason ? { reason } : undefined);
  },
};
