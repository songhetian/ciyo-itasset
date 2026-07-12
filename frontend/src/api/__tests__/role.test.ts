import { describe, it, expect } from 'vitest';
import type { Role, CreateRoleRequest, UpdateRoleRequest, RoleQueryParams } from '../role';

describe('Role API Types', () => {
  it('should define Role interface with required fields', () => {
    const role: Role = {
      id: 1,
      roleName: '系统管理员',
      roleKey: 'admin',
      status: 'active',
      remark: '拥有所有权限',
      createTime: '2024-01-15T08:00:00Z',
      updateTime: '2024-01-15T08:00:00Z',
    };

    expect(role.id).toBe(1);
    expect(role.roleName).toBe('系统管理员');
    expect(role.roleKey).toBe('admin');
    expect(role.status).toBe('active');
  });

  it('should allow null optional fields', () => {
    const role: Role = {
      id: 2,
      roleName: '普通用户',
      roleKey: 'user',
      status: 'inactive',
      remark: null,
      createTime: null,
      updateTime: null,
    };

    expect(role.remark).toBeNull();
    expect(role.createTime).toBeNull();
    expect(role.updateTime).toBeNull();
  });

  it('should define CreateRoleRequest with required fields', () => {
    const request: CreateRoleRequest = {
      roleName: '设备管理员',
      roleKey: 'device_admin',
    };

    expect(request.roleName).toBe('设备管理员');
    expect(request.roleKey).toBe('device_admin');
    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createTime');
  });

  it('should allow CreateRoleRequest with optional fields', () => {
    const request: CreateRoleRequest = {
      roleName: '设备管理员',
      roleKey: 'device_admin',
      status: 'active',
      remark: '负责设备相关操作',
    };

    expect(request.status).toBe('active');
    expect(request.remark).toBe('负责设备相关操作');
  });

  it('should define UpdateRoleRequest as partial of CreateRoleRequest', () => {
    const request: UpdateRoleRequest = {
      roleName: 'Updated Role Name',
      status: 'inactive',
    };

    expect(request.roleName).toBe('Updated Role Name');
    expect(request.status).toBe('inactive');
  });

  it('should define RoleQueryParams with pagination and filters', () => {
    const params: RoleQueryParams = {
      pageNum: 1,
      pageSize: 20,
      status: 'active',
      keyword: '管理',
    };

    expect(params.pageNum).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.status).toBe('active');
    expect(params.keyword).toBe('管理');
  });
});

describe('Role API Service', () => {
  it('should export roleApi with CRUD methods', async () => {
    const { roleApi } = await import('../role');

    expect(roleApi).toBeDefined();
    expect(typeof roleApi.getRoles).toBe('function');
    expect(typeof roleApi.getRoleById).toBe('function');
    expect(typeof roleApi.createRole).toBe('function');
    expect(typeof roleApi.updateRole).toBe('function');
    expect(typeof roleApi.deleteRole).toBe('function');
  });

  it('should export roleApi with menu and dept assignment methods', async () => {
    const { roleApi } = await import('../role');

    expect(typeof roleApi.getRoleMenus).toBe('function');
    expect(typeof roleApi.assignRoleMenus).toBe('function');
    expect(typeof roleApi.getRoleDepts).toBe('function');
    expect(typeof roleApi.assignRoleDepts).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { ROLE_API_ENDPOINTS } = await import('../role');

    expect(ROLE_API_ENDPOINTS.list).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.detail).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.create).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.update).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.delete).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.menus).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.assignMenus).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.depts).toBe('/roles');
    expect(ROLE_API_ENDPOINTS.assignDepts).toBe('/roles');
  });
});
