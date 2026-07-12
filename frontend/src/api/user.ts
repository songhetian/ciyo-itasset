import request from '../lib/request';
import type { Result } from '../lib/request';

export interface User {
  id: number;
  userName: string;
  nickName: string;
  email: string | null;
  phonenumber: string | null;
  status: string;
  deptId?: number;
  createTime: string | null;
  updateTime: string | null;
}

export interface UserListResponse {
  list: User[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface UserQueryParams {
  pageNum?: number;
  pageSize?: number;
  deptId?: number;
  status?: string;
  keyword?: string;
}

export interface CreateUserRequest {
  userName: string;
  nickName: string;
  password: string;
  email?: string | null;
  phonenumber?: string | null;
  status?: string;
  deptId?: number;
}

export type UpdateUserRequest = Partial<Omit<CreateUserRequest, 'userName' | 'password'>> & {
  password?: string;
};

export interface ResetPasswordRequest {
  password: string;
}

export interface UpdateProfileRequest {
  nickName?: string;
  email?: string | null;
  phonenumber?: string | null;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export const USER_API_ENDPOINTS = {
  list: '/users',
  detail: '/users',
  create: '/users',
  update: '/users',
  delete: '/users',
  resetPwd: '/users',
  changeStatus: '/users',
  profile: '/users/profile',
  profilePassword: '/users/profile/password',
} as const;

export const userApi = {
  getUsers(params?: UserQueryParams): Promise<Result<UserListResponse>> {
    return request.get<UserListResponse>(USER_API_ENDPOINTS.list, { params });
  },

  getUserById(id: number): Promise<Result<User>> {
    return request.get<User>(`${USER_API_ENDPOINTS.detail}/${id}`);
  },

  createUser(data: CreateUserRequest): Promise<Result<User>> {
    return request.post<User>(USER_API_ENDPOINTS.create, data);
  },

  updateUser(id: number, data: UpdateUserRequest): Promise<Result<User>> {
    return request.put<User>(`${USER_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteUser(id: number): Promise<Result<void>> {
    return request.delete<void>(`${USER_API_ENDPOINTS.delete}/${id}`);
  },

  resetPassword(id: number, password: string): Promise<Result<void>> {
    return request.put<void>(`${USER_API_ENDPOINTS.resetPwd}/${id}/reset-password`, { password });
  },

  getProfile(): Promise<Result<User>> {
    return request.get<User>(USER_API_ENDPOINTS.profile);
  },

  updateProfile(data: UpdateProfileRequest): Promise<Result<User>> {
    return request.put<User>(USER_API_ENDPOINTS.profile, data);
  },

  changePassword(data: ChangePasswordRequest): Promise<Result<void>> {
    return request.put<void>(USER_API_ENDPOINTS.profilePassword, data);
  },
};

export default userApi;
