import request from '../lib/request';
import type { Result } from '../lib/request';

export type StocktakeStatus = 'pending' | 'in_progress' | 'completed' | 'closed';
export type StocktakeItemStatus = 'normal' | 'shortage' | 'surplus' | 'unscanned';

export interface StocktakeItem {
  id: number;
  stocktakeId: number;
  assetId: number;
  deviceNo: string | null;
  deviceName: string | null;
  status: StocktakeItemStatus;
  scannedBy: number | null;
  scannedAt: string | null;
}

export interface Stocktake {
  id: number;
  name: string;
  deptId: number | null;
  deptName: string | null;
  categoryId: number | null;
  status: StocktakeStatus;
  managerId: number | null;
  managerName: string | null;
  startDate: string | null;
  endDate: string | null;
  items?: StocktakeItem[];
  createdAt: string;
  updatedAt: string;
}

export interface StocktakeListResponse {
  list: Stocktake[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface StocktakeQueryParams {
  pageNum?: number;
  pageSize?: number;
  deptId?: number;
  status?: string;
}

export interface CreateStocktakeRequest {
  name: string;
  deptId: number;
  categoryId?: number | null;
  managerId: number;
  startDate: string;
  endDate?: string | null;
}

export interface ScanDeviceRequest {
  deviceNo: string;
}

export type UpdateStocktakeRequest = Partial<CreateStocktakeRequest>;

export const STOCKTAKE_API_ENDPOINTS = {
  list: '/stocktakes',
  detail: '/stocktakes',
  create: '/stocktakes',
  update: '/stocktakes',
  scan: '/stocktakes',
  close: '/stocktakes',
} as const;

export const stocktakeApi = {
  getStocktakes(params?: StocktakeQueryParams): Promise<Result<StocktakeListResponse>> {
    return request.get<StocktakeListResponse>(STOCKTAKE_API_ENDPOINTS.list, { params });
  },

  getStocktakeById(id: number): Promise<Result<Stocktake>> {
    return request.get<Stocktake>(`${STOCKTAKE_API_ENDPOINTS.detail}/${id}`);
  },

  createStocktake(data: CreateStocktakeRequest): Promise<Result<Stocktake>> {
    return request.post<Stocktake>(STOCKTAKE_API_ENDPOINTS.create, data);
  },

  updateStocktake(id: number, data: UpdateStocktakeRequest): Promise<Result<Stocktake>> {
    return request.put<Stocktake>(`${STOCKTAKE_API_ENDPOINTS.update}/${id}`, data);
  },

  scanDevice(id: number, deviceNo: string): Promise<Result<StocktakeItem>> {
    return request.post<StocktakeItem>(`${STOCKTAKE_API_ENDPOINTS.scan}/${id}/scan`, { deviceNo });
  },

  closeStocktake(id: number): Promise<Result<Stocktake>> {
    return request.put<Stocktake>(`${STOCKTAKE_API_ENDPOINTS.close}/${id}/close`);
  },
};

export default stocktakeApi;
