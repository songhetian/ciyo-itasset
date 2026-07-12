import request from '../lib/request';
import type { Result } from '../lib/request';

export type AssetType = 'device' | 'accessory';
export type OwnerType = 'user' | 'location' | 'asset';
export type AllocationStatus = 'reserved' | 'active' | 'returned';

export interface Allocation {
  id: number;
  assetId: number;
  assetType: AssetType;
  ownerId: number | null;
  ownerType: OwnerType;
  quantity: number;
  allocationDate: string;
  expectedReturnDate: string | null;
  returnDate: string | null;
  status: AllocationStatus;
  note: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface AllocationListResponse {
  list: Allocation[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface AllocationQueryParams {
  pageNum?: number;
  pageSize?: number;
  assetType?: string;
  status?: string;
  ownerId?: number;
}

export interface CreateAllocationRequest {
  assetId: number;
  assetType: AssetType;
  ownerId?: number;
  ownerType?: OwnerType;
  quantity?: number;
  expectedReturnDate?: string | null;
  status?: AllocationStatus;
  note?: string | null;
}

export type UpdateAllocationRequest = Partial<CreateAllocationRequest>;

export const ALLOCATION_API_ENDPOINTS = {
  list: '/allocations',
  detail: '/allocations',
  create: '/allocations',
  update: '/allocations',
  return: '/allocations',
  delete: '/allocations',
} as const;

export const allocationApi = {
  getAllocations(params?: AllocationQueryParams): Promise<Result<AllocationListResponse>> {
    return request.get<AllocationListResponse>(ALLOCATION_API_ENDPOINTS.list, { params });
  },

  getAllocationById(id: number): Promise<Result<Allocation>> {
    return request.get<Allocation>(`${ALLOCATION_API_ENDPOINTS.detail}/${id}`);
  },

  createAllocation(data: CreateAllocationRequest): Promise<Result<Allocation>> {
    return request.post<Allocation>(ALLOCATION_API_ENDPOINTS.create, data);
  },

  updateAllocation(id: number, data: UpdateAllocationRequest): Promise<Result<Allocation>> {
    return request.put<Allocation>(`${ALLOCATION_API_ENDPOINTS.update}/${id}`, data);
  },

  returnAllocation(id: number): Promise<Result<Allocation>> {
    return request.put<Allocation>(`${ALLOCATION_API_ENDPOINTS.return}/${id}/return`);
  },

  deleteAllocation(id: number): Promise<Result<void>> {
    return request.delete<void>(`${ALLOCATION_API_ENDPOINTS.delete}/${id}`);
  },
};

export default allocationApi;
