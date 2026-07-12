import request from '../lib/request';
import type { Result } from '../lib/request';

export type RepairStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type RepairPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Repair {
  id: number;
  deviceId: number;
  deviceNo: string | null;
  deviceName: string | null;
  failureId: number | null;
  failureName: string | null;
  maintenanceType: string;
  description: string | null;
  status: RepairStatus;
  assigneeId: number | null;
  assigneeName: string | null;
  completeTime: string | null;
  createTime: string;
  updateTime: string;
}

export interface CreateRepairRequest {
  deviceId: number;
  failureId?: number | null;
  maintenanceType: string;
  description?: string;
  assigneeId?: number;
}

export type UpdateRepairRequest = Partial<{
  maintenanceType: string;
  description: string;
  assigneeId: number;
}>;

export interface RepairQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  status?: string;
  deviceId?: number;
}

export interface RepairListResponse {
  list: Repair[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export const REPAIR_API_ENDPOINTS = {
  list: '/repairs',
  detail: '/repairs',
  create: '/repairs',
  update: '/repairs',
  delete: '/repairs',
  approve: '/repairs',
} as const;

export const repairApi = {
  getRepairs(params?: RepairQueryParams): Promise<Result<RepairListResponse>> {
    return request.get<RepairListResponse>(REPAIR_API_ENDPOINTS.list, { params });
  },

  getRepairById(id: number): Promise<Result<Repair>> {
    return request.get<Repair>(`${REPAIR_API_ENDPOINTS.detail}/${id}`);
  },

  createRepair(data: CreateRepairRequest): Promise<Result<Repair>> {
    return request.post<Repair>(REPAIR_API_ENDPOINTS.create, data);
  },

  updateRepair(id: number, data: UpdateRepairRequest): Promise<Result<Repair>> {
    return request.put<Repair>(`${REPAIR_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteRepair(id: number): Promise<Result<void>> {
    return request.delete<void>(`${REPAIR_API_ENDPOINTS.delete}/${id}`);
  },

  startRepair(id: number): Promise<Result<Repair>> {
    return request.put<Repair>(`${REPAIR_API_ENDPOINTS.update}/${id}/start`);
  },

  completeRepair(id: number): Promise<Result<Repair>> {
    return request.put<Repair>(`${REPAIR_API_ENDPOINTS.update}/${id}/complete`);
  },
};