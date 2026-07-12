import request from '../lib/request';
import type { Result } from '../lib/request';

export interface ModelAccessory {
  accessoryId: number;
  quantity: number;
  accessory: {
    id: number;
    name: string;
    assetNumber: string;
    specifications: string | null;
  };
}

export interface Model {
  id: number;
  name: string;
  modelNumber: string | null;
  categoryId: number;
  accessories: ModelAccessory[];
  createTime: string;
  updateTime: string | null;
  createBy: number | null;
  updateBy: number | null;
}

export interface ModelListResponse {
  list: Model[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface ModelQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  categoryId?: number;
}

export interface ModelAccessoryInput {
  accessoryId: number;
  quantity: number;
}

export interface CreateModelRequest {
  name?: string;
  modelNumber?: string;
  categoryId: number;
  accessories?: ModelAccessoryInput[];
}

export type UpdateModelRequest = Partial<CreateModelRequest>;

export const MODEL_API_ENDPOINTS = {
  list: '/models',
  detail: '/models',
  create: '/models',
  update: '/models',
  delete: '/models',
} as const;

export const modelApi = {
  getModels(params?: ModelQueryParams): Promise<Result<ModelListResponse>> {
    return request.get<ModelListResponse>(MODEL_API_ENDPOINTS.list, { params });
  },

  getModelById(id: number): Promise<Result<Model>> {
    return request.get<Model>(`${MODEL_API_ENDPOINTS.detail}/${id}`);
  },

  createModel(data: CreateModelRequest): Promise<Result<Model>> {
    return request.post<Model>(MODEL_API_ENDPOINTS.create, data);
  },

  updateModel(id: number, data: UpdateModelRequest): Promise<Result<Model>> {
    return request.put<Model>(`${MODEL_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteModel(id: number): Promise<Result<void>> {
    return request.delete<void>(`${MODEL_API_ENDPOINTS.delete}/${id}`);
  },
};

export default modelApi;
