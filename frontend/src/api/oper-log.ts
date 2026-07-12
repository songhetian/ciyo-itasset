import request from '../lib/request';
import type { Result, PageResult } from '../lib/request';

export interface OperLog {
  id: number;
  title: string;
  businessType: number;
  method: string;
  requestMethod: string;
  operatorType: number;
  operName: string;
  deptName: string;
  operUrl: string;
  operIp: string;
  operLocation: string;
  operParam: string;
  jsonResult: string;
  status: number;
  errorMsg: string;
  operTime: string;
}

export interface OperLogListQuery {
  pageNum?: number;
  pageSize?: number;
  title?: string;
  operName?: string;
  businessType?: number;
  status?: number;
}

export const OPER_LOG_API_ENDPOINTS = {
  list: '/oper-logs',
  clear: '/oper-logs/clear',
} as const;

export const operLogApi = {
  getList(params: OperLogListQuery): Promise<Result<PageResult<OperLog>>> {
    return request.get<PageResult<OperLog>>(OPER_LOG_API_ENDPOINTS.list, { params });
  },

  getById(id: number): Promise<Result<OperLog>> {
    return request.get<OperLog>(`${OPER_LOG_API_ENDPOINTS.list}/${id}`);
  },

  remove(id: number): Promise<Result<null>> {
    return request.delete<null>(`${OPER_LOG_API_ENDPOINTS.list}/${id}`);
  },

  clearAll(): Promise<Result<{ count: number }>> {
    return request.delete<{ count: number }>(OPER_LOG_API_ENDPOINTS.clear);
  },
};

export default operLogApi;
