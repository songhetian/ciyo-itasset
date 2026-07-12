import request from '../lib/request';
import type { Result } from '../lib/request';

export interface DictData {
  id: number;
  dictSort: number;
  dictLabel: string;
  dictValue: string;
  dictType: string;
  cssClass: string | null;
  listClass: string | null;
  isDefault: string;
  status: string;
  createTime: string;
  updateTime: string;
  remark: string | null;
}

export interface CreateDictDataRequest {
  dictSort: number;
  dictLabel: string;
  dictValue: string;
  dictType: string;
  cssClass?: string;
  listClass?: string;
  isDefault: string;
  status: string;
  remark?: string;
}

export interface UpdateDictDataRequest {
  dictSort?: number;
  dictLabel?: string;
  dictValue?: string;
  dictType?: string;
  cssClass?: string;
  listClass?: string;
  isDefault?: string;
  status?: string;
  remark?: string;
}

export interface DictDataQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
}

export interface DictDataListResult {
  list: DictData[];
  total: number;
}

export const DICT_DATA_API_ENDPOINTS = {
  list: '/dict-datas',
  detail: '/dict-datas',
  create: '/dict-datas',
  update: '/dict-datas',
  delete: '/dict-datas',
  byType: '/dict-datas/type',
} as const;

export const dictDataApi = {
  getDictDatas(params?: DictDataQueryParams): Promise<Result<DictDataListResult>> {
    return request.get<DictDataListResult>(DICT_DATA_API_ENDPOINTS.list, { params });
  },

  getDictDataById(id: number): Promise<Result<DictData>> {
    return request.get<DictData>(`${DICT_DATA_API_ENDPOINTS.detail}/${id}`);
  },

  getDictDatasByType(dictType: string): Promise<Result<DictDataListResult>> {
    return request.get<DictDataListResult>(`${DICT_DATA_API_ENDPOINTS.byType}/${dictType}`);
  },

  createDictData(data: CreateDictDataRequest): Promise<Result<DictData>> {
    return request.post<DictData>(DICT_DATA_API_ENDPOINTS.create, data);
  },

  updateDictData(id: number, data: UpdateDictDataRequest): Promise<Result<DictData>> {
    return request.put<DictData>(`${DICT_DATA_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteDictData(id: number): Promise<Result<void>> {
    return request.delete<void>(`${DICT_DATA_API_ENDPOINTS.delete}/${id}`);
  },
};
