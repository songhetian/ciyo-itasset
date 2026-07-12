import request from '../lib/request';
import type { Result } from '../lib/request';

export type FaultSeverity = 'low' | 'medium' | 'high' | 'critical';
export type FaultStatus = 'reported' | 'processing' | 'resolved' | 'closed' | 'cancelled';

export interface Fault {
  id: string;
  deviceId: string;
  deviceName: string;
  deviceAssetNo: string;
  title: string;
  description: string;
  severity: FaultSeverity;
  status: FaultStatus;
  reporter: string;
  reporterId: string;
  reportedAt: string;
  handler: string;
  handlerId: string;
  handledAt: string;
  resolution: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFaultRequest {
  deviceId: string;
  title: string;
  description: string;
  severity: FaultSeverity;
}

export type UpdateFaultRequest = Partial<{
  status: FaultStatus;
  handler: string;
  handlerId: string;
  resolution: string;
  severity: FaultSeverity;
}>;

export interface HandleFaultRequest {
  handler: string;
  handlerId: string;
  status: FaultStatus;
  resolution: string;
}

export interface FaultQueryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: FaultStatus;
  severity?: FaultSeverity;
  deviceId?: string;
}

export interface FaultListResult {
  list: Fault[];
  total: number;
  page: number;
  pageSize: number;
}

export const FAULT_API_ENDPOINTS = {
  list: '/faults',
  detail: '/faults',
  create: '/faults',
  update: '/faults',
  delete: '/faults',
  handle: '/faults',
} as const;

export const faultApi = {
  getFaults(params?: FaultQueryParams): Promise<Result<FaultListResult>> {
    return request.get<FaultListResult>(FAULT_API_ENDPOINTS.list, { params });
  },

  getFaultById(id: string): Promise<Result<Fault>> {
    return request.get<Fault>(`${FAULT_API_ENDPOINTS.detail}/${id}`);
  },

  createFault(data: CreateFaultRequest): Promise<Result<Fault>> {
    return request.post<Fault>(FAULT_API_ENDPOINTS.create, data);
  },

  updateFault(id: string, data: UpdateFaultRequest): Promise<Result<Fault>> {
    return request.put<Fault>(`${FAULT_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteFault(id: string): Promise<Result<void>> {
    return request.delete<void>(`${FAULT_API_ENDPOINTS.delete}/${id}`);
  },

  handleFault(id: string, data: HandleFaultRequest): Promise<Result<Fault>> {
    return request.post<Fault>(`${FAULT_API_ENDPOINTS.handle}/${id}/handle`, data);
  },
};