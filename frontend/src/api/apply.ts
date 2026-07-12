import request from '../lib/request';
import type { Result } from '../lib/request';

export type ApplyType = 'device' | 'accessory' | 'repair';
export type ApplyStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export interface Application {
  id: number;
  applyNo: string;
  applyType: ApplyType;
  assetId: number | null;
  assetType: string | null;
  applicantId: number;
  applicantDeptId: number | null;
  description: string | null;
  quantity: number;
  status: ApplyStatus;
  approverId: number | null;
  approvalTime: string | null;
  approvalNote: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface ApplyListResponse {
  list: Application[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface ApplyQueryParams {
  pageNum?: number;
  pageSize?: number;
  applyType?: string;
  status?: string;
  applicantId?: number;
}

export interface CreateApplyRequest {
  applyType: ApplyType;
  assetId: number;
  assetType?: string;
  description: string;
  quantity?: number;
}

export interface ApproveApplyRequest {
  approvalNote?: string | null;
}

export type RejectApplyRequest = ApproveApplyRequest;

export const APPLY_API_ENDPOINTS = {
  list: '/applications',
  detail: '/applications',
  create: '/applications',
  approve: '/applications',
  reject: '/applications',
  complete: '/applications',
  delete: '/applications',
} as const;

export const applyApi = {
  getApplications(params?: ApplyQueryParams): Promise<Result<ApplyListResponse>> {
    return request.get<ApplyListResponse>(APPLY_API_ENDPOINTS.list, { params });
  },

  getApplicationById(id: number): Promise<Result<Application>> {
    return request.get<Application>(`${APPLY_API_ENDPOINTS.detail}/${id}`);
  },

  createApplication(data: CreateApplyRequest): Promise<Result<Application>> {
    return request.post<Application>(APPLY_API_ENDPOINTS.create, data);
  },

  approveApplication(id: number, data?: ApproveApplyRequest): Promise<Result<Application>> {
    return request.put<Application>(`${APPLY_API_ENDPOINTS.approve}/${id}/approve`, data);
  },

  rejectApplication(id: number, data?: RejectApplyRequest): Promise<Result<Application>> {
    return request.put<Application>(`${APPLY_API_ENDPOINTS.reject}/${id}/reject`, data);
  },

  completeApplication(id: number): Promise<Result<Application>> {
    return request.put<Application>(`${APPLY_API_ENDPOINTS.complete}/${id}/complete`);
  },

  deleteApplication(id: number): Promise<Result<void>> {
    return request.delete<void>(`${APPLY_API_ENDPOINTS.delete}/${id}`);
  },
};

export default applyApi;
