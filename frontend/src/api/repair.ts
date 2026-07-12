import request from '../lib/request';
import type { Result } from '../lib/request';

export type RepairStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'in_repair'
  | 'completed'
  | 'cancelled';

export type RepairPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Repair {
  id: string;
  deviceId: string;
  deviceName: string;
  deviceAssetNo: string;
  faultId: string;
  faultTitle: string;
  title: string;
  description: string;
  status: RepairStatus;
  priority: RepairPriority;
  applicant: string;
  applicantId: string;
  appliedAt: string;
  approver: string;
  approverId: string;
  approvedAt: string;
  approvalComment: string;
  repairPerson: string;
  expectedCost: number;
  actualCost: number;
  expectedCompleteDate: string;
  actualCompleteDate: string;
  repairResult: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRepairRequest {
  deviceId: string;
  faultId: string;
  title: string;
  description: string;
  priority: RepairPriority;
  expectedCost: number;
  expectedCompleteDate: string;
}

export type UpdateRepairRequest = Partial<{
  status: RepairStatus;
  repairPerson: string;
  actualCost: number;
  actualCompleteDate: string;
  repairResult: string;
  priority: RepairPriority;
}>;

export interface ApproveRepairRequest {
  status: 'approved' | 'rejected';
  approver: string;
  approverId: string;
  approvalComment: string;
}

export interface RepairQueryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: RepairStatus;
  priority?: RepairPriority;
}

export interface RepairListResult {
  list: Repair[];
  total: number;
  page: number;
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
  getRepairs(params?: RepairQueryParams): Promise<Result<RepairListResult>> {
    return request.get<RepairListResult>(REPAIR_API_ENDPOINTS.list, { params });
  },

  getRepairById(id: string): Promise<Result<Repair>> {
    return request.get<Repair>(`${REPAIR_API_ENDPOINTS.detail}/${id}`);
  },

  createRepair(data: CreateRepairRequest): Promise<Result<Repair>> {
    return request.post<Repair>(REPAIR_API_ENDPOINTS.create, data);
  },

  updateRepair(id: string, data: UpdateRepairRequest): Promise<Result<Repair>> {
    return request.put<Repair>(`${REPAIR_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteRepair(id: string): Promise<Result<void>> {
    return request.delete<void>(`${REPAIR_API_ENDPOINTS.delete}/${id}`);
  },

  approveRepair(id: string, data: ApproveRepairRequest): Promise<Result<Repair>> {
    return request.post<Repair>(`${REPAIR_API_ENDPOINTS.approve}/${id}/approve`, data);
  },
};