import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Msg {
  id: number;
  msgId: string | null;
  title: string | null;
  content: string | null;
  msgParams: string | null;
  receiver: string | null;
  result: string | null;
  sendNum: number;
  type: string | null;
  sendStatus: string;
  sendTime: string | null;
  remark: string | null;
  createTime: string | null;
  createBy: number | null;
}

export interface CreateMsgRequest {
  msgId?: string;
  title?: string;
  content?: string;
  msgParams?: string;
  receiver?: string;
  result?: string;
  type?: string;
  sendStatus?: string;
  remark?: string;
}

export interface UpdateMsgRequest {
  msgId?: string;
  title?: string;
  content?: string;
  msgParams?: string;
  receiver?: string;
  result?: string;
  type?: string;
  sendStatus?: string;
  remark?: string;
}

export interface MsgQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  type?: string;
  sendStatus?: string;
}

export interface MsgListResult {
  list: Msg[];
  total: number;
}

export const MSG_API_ENDPOINTS = {
  list: '/msgs',
  detail: '/msgs',
  create: '/msgs',
  update: '/msgs',
  delete: '/msgs',
} as const;

export const msgApi = {
  getMsgs(params?: MsgQueryParams): Promise<Result<MsgListResult>> {
    return request.get<MsgListResult>(MSG_API_ENDPOINTS.list, { params });
  },

  getMsgById(id: number): Promise<Result<Msg>> {
    return request.get<Msg>(`${MSG_API_ENDPOINTS.detail}/${id}`);
  },

  createMsg(data: CreateMsgRequest): Promise<Result<Msg>> {
    return request.post<Msg>(MSG_API_ENDPOINTS.create, data);
  },

  updateMsg(id: number, data: UpdateMsgRequest): Promise<Result<Msg>> {
    return request.put<Msg>(`${MSG_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteMsg(id: number): Promise<Result<void>> {
    return request.delete<void>(`${MSG_API_ENDPOINTS.delete}/${id}`);
  },
};
