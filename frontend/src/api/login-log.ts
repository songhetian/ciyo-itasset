import request from '../lib/request';
import type { Result, PageResult } from '../lib/request';

export type LoginLogStatus = '0' | '1';

export interface LoginLog {
  id: number;
  userName: string;
  ipaddr: string;
  status: LoginLogStatus | string;
  loginTime: string;
  msg: string;
}

export interface LoginLogListQuery {
  pageNum?: number;
  pageSize?: number;
  userName?: string;
  status?: LoginLogStatus;
}

export const LOGIN_LOG_API_ENDPOINTS = {
  list: '/login-logs',
  clear: '/login-logs/clear',
} as const;

export const loginLogApi = {
  getList(params: LoginLogListQuery): Promise<Result<PageResult<LoginLog>>> {
    return request.get<PageResult<LoginLog>>(LOGIN_LOG_API_ENDPOINTS.list, { params });
  },

  clearAll(): Promise<Result<{ count: number }>> {
    return request.delete<{ count: number }>(LOGIN_LOG_API_ENDPOINTS.clear);
  },
};

export default loginLogApi;
