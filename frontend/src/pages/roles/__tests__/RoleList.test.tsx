import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

const mockSetParams = vi.fn();
const mockSearchParamsState = {
  keyword: '',
  status: '',
  pageNum: 1,
  pageSize: 20,
};

vi.mock('../../../hooks/useRoles', () => ({
  useRoles: vi.fn(),
  useCreateRole: vi.fn(),
  useUpdateRole: vi.fn(),
  useDeleteRole: vi.fn(),
}));

vi.mock('../../../hooks/useSearchParams', () => ({
  useSearchParams: vi.fn(() => [mockSearchParamsState, mockSetParams]),
}));

vi.mock('../RolePermissionModal', () => ({
  RolePermissionModal: () => null,
}));

describe('RoleList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsState.keyword = '';
    mockSearchParamsState.status = '';
    mockSearchParamsState.pageNum = 1;
    mockSearchParamsState.pageSize = 20;
  });

  it('should render page title', async () => {
    const { useRoles, useCreateRole, useUpdateRole, useDeleteRole } = await import('../../../hooks/useRoles');
    vi.mocked(useRoles).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RoleList } = await import('../RoleList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RoleList)
      )
    );

    expect(screen.getByText('角色管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useRoles, useCreateRole, useUpdateRole, useDeleteRole } = await import('../../../hooks/useRoles');
    vi.mocked(useRoles).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RoleList } = await import('../RoleList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RoleList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render table with data', async () => {
    const { useRoles, useCreateRole, useUpdateRole, useDeleteRole } = await import('../../../hooks/useRoles');

    vi.mocked(useRoles).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              roleName: '管理员',
              roleKey: 'admin',
              status: '0',
              remark: '系统管理员',
              createTime: '2024-01-15T08:00:00Z',
            },
            {
              id: 2,
              roleName: '普通用户',
              roleKey: 'user',
              status: '0',
              remark: '普通用户角色',
              createTime: '2024-01-16T08:00:00Z',
            },
          ],
          total: 2,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RoleList } = await import('../RoleList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RoleList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('管理员')).toBeInTheDocument();
      expect(screen.getByText('admin')).toBeInTheDocument();
      expect(screen.getByText('普通用户')).toBeInTheDocument();
      expect(screen.getByText('user')).toBeInTheDocument();
    });
  });

  it('should show status tags', async () => {
    const { useRoles, useCreateRole, useUpdateRole, useDeleteRole } = await import('../../../hooks/useRoles');

    vi.mocked(useRoles).mockReturnValue({
      data: {
        data: {
          list: [
            { id: 1, roleName: '正常角色', roleKey: 'active', status: '0', remark: '', createTime: '2024-01-15T08:00:00Z' },
            { id: 2, roleName: '停用角色', roleKey: 'inactive', status: '1', remark: '', createTime: '2024-01-16T08:00:00Z' },
          ],
          total: 2,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RoleList } = await import('../RoleList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RoleList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('正常')).toBeInTheDocument();
      expect(screen.getByText('停用')).toBeInTheDocument();
    });
  });

  it('should show empty state', async () => {
    const { useRoles, useCreateRole, useUpdateRole, useDeleteRole } = await import('../../../hooks/useRoles');

    vi.mocked(useRoles).mockReturnValue({
      data: {
        data: {
          list: [],
          total: 0,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteRole).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RoleList } = await import('../RoleList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RoleList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('暂无数据')).toBeInTheDocument();
    });
  });
});
