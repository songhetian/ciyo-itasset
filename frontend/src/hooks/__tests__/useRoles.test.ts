import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

vi.mock('../../api/role', () => ({
  roleApi: {
    getRoles: vi.fn(),
    getRoleById: vi.fn(),
    createRole: vi.fn(),
    updateRole: vi.fn(),
    deleteRole: vi.fn(),
    getRoleMenus: vi.fn(),
    assignRoleMenus: vi.fn(),
    getRoleDepts: vi.fn(),
    assignRoleDepts: vi.fn(),
  },
}));

describe('useRoles hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch roles list with pagination', async () => {
    const { roleApi } = await import('../../api/role');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            name: 'admin',
            displayName: '管理员',
            description: '系统管理员',
            status: 1,
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(roleApi.getRoles).mockResolvedValueOnce(mockData);

    const { useRoles } = await import('../useRoles');
    const { result } = renderHook(() => useRoles({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(roleApi.getRoles).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});

describe('useCreateRole hook', () => {
  it('should create role and invalidate query', async () => {
    const { roleApi } = await import('../../api/role');
    const mockRole = {
      id: 2,
      name: 'editor',
      displayName: '编辑员',
      description: '内容编辑',
      status: 1,
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-01T00:00:00Z',
    };

    vi.mocked(roleApi.createRole).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockRole,
    });

    const { useCreateRole } = await import('../useRoles');
    const { result } = renderHook(() => useCreateRole(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      name: 'editor',
      displayName: '编辑员',
      description: '内容编辑',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(roleApi.createRole).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe(2);
  });
});

describe('useUpdateRole hook', () => {
  it('should update role by id', async () => {
    const { roleApi } = await import('../../api/role');

    vi.mocked(roleApi.updateRole).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useUpdateRole } = await import('../useRoles');
    const { result } = renderHook(() => useUpdateRole(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 1, data: { displayName: '超级管理员' } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(roleApi.updateRole).toHaveBeenCalledWith(1, { displayName: '超级管理员' });
  });
});

describe('useRoleMenus hook', () => {
  it('should fetch role menus by roleId', async () => {
    const { roleApi } = await import('../../api/role');
    const mockMenus = {
      code: 200,
      message: 'ok',
      data: [
        { id: 1, name: '系统管理', path: '/system', type: 'menu' },
        { id: 2, name: '设备管理', path: '/devices', type: 'menu' },
      ],
    };

    vi.mocked(roleApi.getRoleMenus).mockResolvedValueOnce(mockMenus);

    const { useRoleMenus } = await import('../useRoles');
    const { result } = renderHook(() => useRoleMenus(1), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data).toHaveLength(2);
    expect(roleApi.getRoleMenus).toHaveBeenCalledWith(1);
  });
});
