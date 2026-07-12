import request from '../lib/request';
import type { Result } from '../lib/request';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface UserInfo {
  id: number;
  userName: string;
  nickName: string;
  email: string | null;
  phonenumber: string | null;
  status: string;
  deptId?: number;
  dataScope?: string;
}

export const AUTH_API_ENDPOINTS = {
  login: '/auth/login',
  me: '/auth/me',
  logout: '/auth/logout',
} as const;

export const authApi = {
  login(data: LoginRequest): Promise<Result<LoginResponse>> {
    return request.post<LoginResponse>(AUTH_API_ENDPOINTS.login, data);
  },

  getMe(): Promise<Result<UserInfo>> {
    return request.get<UserInfo>(AUTH_API_ENDPOINTS.me);
  },

  logout(): Promise<Result<void>> {
    return request.post<void>(AUTH_API_ENDPOINTS.logout);
  },
};

export default authApi;
