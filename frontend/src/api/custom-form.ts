import request from '../lib/request';
import type { Result } from '../lib/request';

export interface CustomForm {
  id: number;
  formName: string;
  formCode: string;
  formType: string | null;
  status: string;
  createTime: string | null;
  updateTime: string | null;
  createBy: number | null;
  updateBy: number | null;
}

export interface CreateCustomFormRequest {
  formName: string;
  formCode: string;
  formType?: string;
  status?: string;
}

export interface UpdateCustomFormRequest {
  formName?: string;
  formCode?: string;
  formType?: string;
  status?: string;
}

export interface CustomFormQueryParams {
  pageNum?: number;
  pageSize?: number;
  formType?: string;
  formCode?: string;
  keyword?: string;
}

export interface CustomFormListResult {
  list: CustomForm[];
  total: number;
}

export const CUSTOM_FORM_API_ENDPOINTS = {
  list: '/custom-forms',
  detail: '/custom-forms',
  create: '/custom-forms',
  update: '/custom-forms',
  delete: '/custom-forms',
} as const;

export const customFormApi = {
  getCustomForms(params?: CustomFormQueryParams): Promise<Result<CustomFormListResult>> {
    return request.get<CustomFormListResult>(CUSTOM_FORM_API_ENDPOINTS.list, { params });
  },

  getCustomFormById(id: number): Promise<Result<CustomForm>> {
    return request.get<CustomForm>(`${CUSTOM_FORM_API_ENDPOINTS.detail}/${id}`);
  },

  createCustomForm(data: CreateCustomFormRequest): Promise<Result<CustomForm>> {
    return request.post<CustomForm>(CUSTOM_FORM_API_ENDPOINTS.create, data);
  },

  updateCustomForm(id: number, data: UpdateCustomFormRequest): Promise<Result<CustomForm>> {
    return request.put<CustomForm>(`${CUSTOM_FORM_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteCustomForm(id: number): Promise<Result<void>> {
    return request.delete<void>(`${CUSTOM_FORM_API_ENDPOINTS.delete}/${id}`);
  },
};
