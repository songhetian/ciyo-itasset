import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Brand {
  id: number;
  name: string;
  description: string | null;
  createTime: string | null;
  updateTime: string | null;
  createBy: number | null;
  updateBy: number | null;
}

export interface CreateBrandRequest {
  name: string;
  description?: string;
}

export interface UpdateBrandRequest {
  name?: string;
  description?: string;
}

export interface BrandQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
}

export interface BrandListResult {
  list: Brand[];
  total: number;
}

export const BRAND_API_ENDPOINTS = {
  list: '/brands',
  detail: '/brands',
  create: '/brands',
  update: '/brands',
  delete: '/brands',
} as const;

export const brandApi = {
  getBrands(params?: BrandQueryParams): Promise<Result<BrandListResult>> {
    return request.get<BrandListResult>(BRAND_API_ENDPOINTS.list, { params });
  },

  getBrandById(id: number): Promise<Result<Brand>> {
    return request.get<Brand>(`${BRAND_API_ENDPOINTS.detail}/${id}`);
  },

  createBrand(data: CreateBrandRequest): Promise<Result<Brand>> {
    return request.post<Brand>(BRAND_API_ENDPOINTS.create, data);
  },

  updateBrand(id: number, data: UpdateBrandRequest): Promise<Result<Brand>> {
    return request.put<Brand>(`${BRAND_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteBrand(id: number): Promise<Result<void>> {
    return request.delete<void>(`${BRAND_API_ENDPOINTS.delete}/${id}`);
  },
};
