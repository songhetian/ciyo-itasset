import request from '../lib/request';
import type { Result } from '../lib/request';

export interface RolePermission {
  roleId: number;
  menuIds: number[];
  deptIds: number[];
  dataScope?: 'all' | 'dept' | 'dept_and_child' | 'self';
}

export const rolePermissionApi = {
  getRoleMenus(roleId: number): Promise<Result<number[]>> {
    return request.get<number[]>(`/roles/${roleId}/menus`);
  },

  assignRoleMenus(roleId: number, menuIds: number[]): Promise<Result<{ roleId: number; menuIds: number[] }>> {
    return request.post(`/roles/${roleId}/menus`, { menuIds });
  },

  getRoleDepts(roleId: number): Promise<Result<number[]>> {
    return request.get<number[]>(`/roles/${roleId}/depts`);
  },

  assignRoleDepts(roleId: number, deptIds: number[]): Promise<Result<{ roleId: number; deptIds: number[] }>> {
    return request.post(`/roles/${roleId}/depts`, { deptIds });
  },
};

export default rolePermissionApi;
