import request from '../lib/request';
import type { Result } from '../lib/request';

export interface CustomField {
  id: number;
  formId: number;
  fieldKey: string;
  fieldLabel: string;
  fieldType: string;
  fieldProps: string | null;
  fieldRules: string | null;
  fieldSort: number;
  isRequired: string;
  isUnique: string;
  isSearch: string;
  isEdit: string;
  isShow: string;
  createTime: string | null;
  updateTime: string | null;
  createBy: number | null;
  updateBy: number | null;
}

export interface CreateCustomFieldRequest {
  formId: number;
  fieldKey: string;
  fieldLabel: string;
  fieldType: string;
  fieldProps?: string;
  fieldRules?: string;
  fieldSort?: number;
  isRequired?: string;
  isUnique?: string;
  isSearch?: string;
  isEdit?: string;
  isShow?: string;
}

export interface UpdateCustomFieldRequest {
  formId?: number;
  fieldKey?: string;
  fieldLabel?: string;
  fieldType?: string;
  fieldProps?: string;
  fieldRules?: string;
  fieldSort?: number;
  isRequired?: string;
  isUnique?: string;
  isSearch?: string;
  isEdit?: string;
  isShow?: string;
}

export interface CustomFieldQueryParams {
  pageNum?: number;
  pageSize?: number;
  formId?: number;
  fieldKey?: string;
  keyword?: string;
}

export interface CustomFieldListResult {
  list: CustomField[];
  total: number;
}

export const CUSTOM_FIELD_API_ENDPOINTS = {
  list: '/custom-fields',
  detail: '/custom-fields',
  create: '/custom-fields',
  update: '/custom-fields',
  delete: '/custom-fields',
} as const;

export const customFieldApi = {
  getCustomFields(params?: CustomFieldQueryParams): Promise<Result<CustomFieldListResult>> {
    return request.get<CustomFieldListResult>(CUSTOM_FIELD_API_ENDPOINTS.list, { params });
  },

  getCustomFieldById(id: number): Promise<Result<CustomField>> {
    return request.get<CustomField>(`${CUSTOM_FIELD_API_ENDPOINTS.detail}/${id}`);
  },

  createCustomField(data: CreateCustomFieldRequest): Promise<Result<CustomField>> {
    return request.post<CustomField>(CUSTOM_FIELD_API_ENDPOINTS.create, data);
  },

  updateCustomField(id: number, data: UpdateCustomFieldRequest): Promise<Result<CustomField>> {
    return request.put<CustomField>(`${CUSTOM_FIELD_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteCustomField(id: number): Promise<Result<void>> {
    return request.delete<void>(`${CUSTOM_FIELD_API_ENDPOINTS.delete}/${id}`);
  },
};
