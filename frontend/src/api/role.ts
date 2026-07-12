import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Role {
  id: number;
  roleName: string;
  roleKey: string;
  status: string;
  remark: string | null;
  createTime: string | null;
  updateTime: string | null;
}

export interface RoleListResponse {
  list: Role[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface RoleQueryParams {
  pageNum?: number;
  pageSize?: number;
  status?: string;
  keyword?: string;
}

export interface CreateRoleRequest {
  roleName: string;
  roleKey: string;
  status?: string;
  remark?: string | null;
}

export type UpdateRoleRequest = Partial<CreateRoleRequest>;

export const ROLE_API_ENDPOINTS = {
  list: '/roles',
  detail: '/roles',
  create: '/roles',
  update: '/roles',
  delete: '/roles',
  menus: '/roles',
  assignMenus: '/roles',
  depts: '/roles',
  assignDepts: '/roles',
} as const;

export const roleApi = {
  getRoles(params?: RoleQueryParams): Promise<Result<RoleListResponse>> {
    return request.get<RoleListResponse>(ROLE_API_ENDPOINTS.list, { params });
  },

  getRoleById(id: number): Promise<Result<Role>> {
    return request.get<Role>(`${ROLE_API_ENDPOINTS.detail}/${id}`);
  },

  createRole(data: CreateRoleRequest): Promise<Result<Role>> {
    return request.post<Role>(ROLE_API_ENDPOINTS.create, data);
  },

  updateRole(id: number, data: UpdateRoleRequest): Promise<Result<Role>> {
    return request.put<Role>(`${ROLE_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteRole(id: number): Promise<Result<void>> {
    return request.delete<void>(`${ROLE_API_ENDPOINTS.delete}/${id}`);
  },

  getRoleMenus(id: number): Promise<Result<number[]>> {
    return request.get<number[]>(`${ROLE_API_ENDPOINTS.menus}/${id}/menus`);
  },

  assignRoleMenus(id: number, menuIds: number[]): Promise<Result<void>> {
    return request.post<void>(`${ROLE_API_ENDPOINTS.assignMenus}/${id}/menus`, { menuIds });
  },

  getRoleDepts(id: number): Promise<Result<number[]>> {
    return request.get<number[]>(`${ROLE_API_ENDPOINTS.depts}/${id}/depts`);
  },

  assignRoleDepts(id: number, deptIds: number[]): Promise<Result<void>> {
    return request.post<void>(`${ROLE_API_ENDPOINTS.assignDepts}/${id}/depts`, { deptIds });
  },
};

export default roleApi;
