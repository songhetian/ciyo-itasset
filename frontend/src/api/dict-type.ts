import request from '../lib/request';
import type { Result } from '../lib/request';

export interface DictType {
  id: number;
  dictName: string;
  dictType: string;
  status: string;
  createTime: string;
  updateTime: string;
  remark: string | null;
}

export interface CreateDictTypeRequest {
  dictName: string;
  dictType: string;
  status: string;
  remark?: string;
}

export interface UpdateDictTypeRequest {
  dictName?: string;
  dictType?: string;
  status?: string;
  remark?: string;
}

export interface DictTypeQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
}

export interface DictTypeListResult {
  list: DictType[];
  total: number;
}

export const DICT_TYPE_API_ENDPOINTS = {
  list: '/dict-types',
  detail: '/dict-types',
  create: '/dict-types',
  update: '/dict-types',
  delete: '/dict-types',
} as const;

export const dictTypeApi = {
  getDictTypes(params?: DictTypeQueryParams): Promise<Result<DictTypeListResult>> {
    return request.get<DictTypeListResult>(DICT_TYPE_API_ENDPOINTS.list, { params });
  },

  getDictTypeById(id: number): Promise<Result<DictType>> {
    return request.get<DictType>(`${DICT_TYPE_API_ENDPOINTS.detail}/${id}`);
  },

  createDictType(data: CreateDictTypeRequest): Promise<Result<DictType>> {
    return request.post<DictType>(DICT_TYPE_API_ENDPOINTS.create, data);
  },

  updateDictType(id: number, data: UpdateDictTypeRequest): Promise<Result<DictType>> {
    return request.put<DictType>(`${DICT_TYPE_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteDictType(id: number): Promise<Result<void>> {
    return request.delete<void>(`${DICT_TYPE_API_ENDPOINTS.delete}/${id}`);
  },
};
