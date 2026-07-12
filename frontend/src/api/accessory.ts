import request from '../lib/request';
import type { Result } from '../lib/request';

export type AccessoryCategory =
  | 'mouse'
  | 'keyboard'
  | 'charger'
  | 'cable'
  | 'bag'
  | 'stand'
  | 'headphone'
  | 'other';

export interface Accessory {
  id: string;
  name: string;
  category: AccessoryCategory;
  brand: string;
  model: string;
  spec: string;
  stock: number;
  warningThreshold: number;
  unit: string;
  price: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccessoryRequest {
  name: string;
  category: AccessoryCategory;
  brand: string;
  model: string;
  spec: string;
  stock: number;
  warningThreshold: number;
  unit: string;
  price: number;
  description: string;
}

export type UpdateAccessoryRequest = Partial<CreateAccessoryRequest>;

export interface AccessoryQueryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  category?: AccessoryCategory;
  brand?: string;
  lowStock?: boolean;
}

export interface AccessoryListResult {
  list: Accessory[];
  total: number;
  page: number;
  pageSize: number;
}

export interface StockAdjustRequest {
  quantity: number;
  type: 'in' | 'out';
  reason: string;
}

export const ACCESSORY_API_ENDPOINTS = {
  list: '/accessories',
  detail: '/accessories',
  create: '/accessories',
  update: '/accessories',
  delete: '/accessories',
  adjustStock: '/accessories',
} as const;

export const accessoryApi = {
  getAccessories(params?: AccessoryQueryParams): Promise<Result<AccessoryListResult>> {
    return request.get<AccessoryListResult>(ACCESSORY_API_ENDPOINTS.list, { params });
  },

  getAccessoryById(id: string): Promise<Result<Accessory>> {
    return request.get<Accessory>(`${ACCESSORY_API_ENDPOINTS.detail}/${id}`);
  },

  createAccessory(data: CreateAccessoryRequest): Promise<Result<Accessory>> {
    return request.post<Accessory>(ACCESSORY_API_ENDPOINTS.create, data);
  },

  updateAccessory(id: string, data: UpdateAccessoryRequest): Promise<Result<Accessory>> {
    return request.put<Accessory>(`${ACCESSORY_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteAccessory(id: string): Promise<Result<void>> {
    return request.delete<void>(`${ACCESSORY_API_ENDPOINTS.delete}/${id}`);
  },

  adjustStock(id: string, data: StockAdjustRequest): Promise<Result<Accessory>> {
    return request.post<Accessory>(`${ACCESSORY_API_ENDPOINTS.adjustStock}/${id}/stock`, data);
  },
};