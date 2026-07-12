import request from '../lib/request';
import type { Result } from '../lib/request';

export type OperationType = 'ADD' | 'REPLACE' | 'REMOVE';

export interface DeviceUpgrade {
  id: number;
  deviceId: number;
  accessoryId: number;
  operationType: OperationType;
  originalAccessoryId: number | null;
  quantity: number;
  note: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface DeviceUpgradeListResponse {
  list: DeviceUpgrade[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface DeviceUpgradeQueryParams {
  pageNum?: number;
  pageSize?: number;
  deviceId?: number;
  operationType?: string;
}

export interface CreateDeviceUpgradeRequest {
  deviceId: number;
  accessoryId: number;
  operationType: OperationType;
  originalAccessoryId?: number | null;
  quantity?: number;
  note?: string | null;
}

export const DEVICE_UPGRADE_API_ENDPOINTS = {
  list: '/device-upgrades',
  detail: '/device-upgrades',
  create: '/device-upgrades',
  delete: '/device-upgrades',
} as const;

export const deviceUpgradeApi = {
  getUpgrades(params?: DeviceUpgradeQueryParams): Promise<Result<DeviceUpgradeListResponse>> {
    return request.get<DeviceUpgradeListResponse>(DEVICE_UPGRADE_API_ENDPOINTS.list, { params });
  },

  getUpgradeById(id: number): Promise<Result<DeviceUpgrade>> {
    return request.get<DeviceUpgrade>(`${DEVICE_UPGRADE_API_ENDPOINTS.detail}/${id}`);
  },

  createUpgrade(data: CreateDeviceUpgradeRequest): Promise<Result<DeviceUpgrade>> {
    return request.post<DeviceUpgrade>(DEVICE_UPGRADE_API_ENDPOINTS.create, data);
  },

  deleteUpgrade(id: number): Promise<Result<void>> {
    return request.delete<void>(`${DEVICE_UPGRADE_API_ENDPOINTS.delete}/${id}`);
  },
};

export default deviceUpgradeApi;
