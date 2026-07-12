import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RolePermissionModal } from '../RolePermissionModal';

vi.mock('../../../hooks/useMenus', () => ({
  useMenuTree: vi.fn(() => ({
    data: { data: [] },
    isLoading: false,
  })),
}));

vi.mock('../../../hooks/useRolePermissions', () => ({
  useRoleMenus: vi.fn(() => ({
    data: { data: [] },
    isLoading: false,
  })),
  useAssignRoleMenus: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
}));

describe('RolePermissionModal', () => {
  it('should render modal title with role name', () => {
    render(
      <RolePermissionModal
        visible={true}
        roleId={1}
        roleName="管理员"
        onClose={() => {}}
      />
    );
    expect(screen.getByText('配置权限 - 管理员')).toBeInTheDocument();
  });

  it('should render data scope options', () => {
    render(
      <RolePermissionModal
        visible={true}
        roleId={1}
        roleName="管理员"
        onClose={() => {}}
      />
    );
    expect(screen.getByText('数据权限范围')).toBeInTheDocument();
    expect(screen.getByText('全部数据权限')).toBeInTheDocument();
    expect(screen.getByText('本部门数据权限')).toBeInTheDocument();
  });
});
