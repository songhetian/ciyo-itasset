import request from '../lib/request';
import type { Result } from '../lib/request';

export interface MsgTemplate {
  id: number;
  templateName: string;
  templateCode: string;
  templateContent: string | null;
  templateType: string;
  status: string;
  createTime: string | null;
  updateTime: string | null;
  createBy: number | null;
  updateBy: number | null;
}

export interface CreateMsgTemplateRequest {
  templateName: string;
  templateCode: string;
  templateContent?: string;
  templateType: string;
  status?: string;
}

export interface UpdateMsgTemplateRequest {
  templateName?: string;
  templateCode?: string;
  templateContent?: string;
  templateType?: string;
  status?: string;
}

export interface MsgTemplateQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  templateType?: string;
}

export interface MsgTemplateListResult {
  list: MsgTemplate[];
  total: number;
}

export const MSG_TEMPLATE_API_ENDPOINTS = {
  list: '/msg-templates',
  detail: '/msg-templates',
  create: '/msg-templates',
  update: '/msg-templates',
  delete: '/msg-templates',
} as const;

export const msgTemplateApi = {
  getMsgTemplates(params?: MsgTemplateQueryParams): Promise<Result<MsgTemplateListResult>> {
    return request.get<MsgTemplateListResult>(MSG_TEMPLATE_API_ENDPOINTS.list, { params });
  },

  getMsgTemplateById(id: number): Promise<Result<MsgTemplate>> {
    return request.get<MsgTemplate>(`${MSG_TEMPLATE_API_ENDPOINTS.detail}/${id}`);
  },

  createMsgTemplate(data: CreateMsgTemplateRequest): Promise<Result<MsgTemplate>> {
    return request.post<MsgTemplate>(MSG_TEMPLATE_API_ENDPOINTS.create, data);
  },

  updateMsgTemplate(id: number, data: UpdateMsgTemplateRequest): Promise<Result<MsgTemplate>> {
    return request.put<MsgTemplate>(`${MSG_TEMPLATE_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteMsgTemplate(id: number): Promise<Result<void>> {
    return request.delete<void>(`${MSG_TEMPLATE_API_ENDPOINTS.delete}/${id}`);
  },
};
