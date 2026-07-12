import request from '../lib/request';
import type { Result } from '../lib/request';

export type FaultSeverity = 'low' | 'medium' | 'high' | 'critical';
export type FaultStatus = 'reported' | 'processing' | 'resolved' | 'closed';

export interface Fault {
  id: number;
  deviceId: number;
  deviceNo: string | null;
  deviceName: string | null;
  failureName: string;
  failureDescription: string | null;
  failureDate: string;
  status: FaultStatus;
  reportedBy: number | null;
  reportedName: string | null;
  resolvedBy: number | null;
  resolvedName: string | null;
  resolvedDate: string | null;
  createTime: string;
  updateTime: string;
}

export interface CreateFaultRequest {
  deviceId: number;
  failureName: string;
  failureDescription?: string;
  failureDate: string;
}

export type UpdateFaultRequest = Partial<{
  failureName: string;
  failureDescription: string;
}>;

export interface HandleFaultRequest {
  handler: string;
  handlerId: string;
  status: FaultStatus;
  resolution: string;
}

export interface FaultQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  status?: string;
  severity?: string;
  deviceId?: number;
}

export interface FaultListResponse {
  list: Fault[];
  total: number;
  pageNum: number;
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
  getFaults(params?: FaultQueryParams): Promise<Result<FaultListResponse>> {
    return request.get<FaultListResponse>(FAULT_API_ENDPOINTS.list, { params });
  },

  getFaultById(id: number): Promise<Result<Fault>> {
    return request.get<Fault>(`${FAULT_API_ENDPOINTS.detail}/${id}`);
  },

  createFault(data: CreateFaultRequest): Promise<Result<Fault>> {
    return request.post<Fault>(FAULT_API_ENDPOINTS.create, data);
  },

  updateFault(id: number, data: UpdateFaultRequest): Promise<Result<Fault>> {
    return request.put<Fault>(`${FAULT_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteFault(id: number): Promise<Result<void>> {
    return request.delete<void>(`${FAULT_API_ENDPOINTS.delete}/${id}`);
  },

  handleFault(id: number, data: HandleFaultRequest): Promise<Result<Fault>> {
    return request.post<Fault>(`${FAULT_API_ENDPOINTS.handle}/${id}/handle`, data);
  },
};