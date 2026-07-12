import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rolePermissionApi } from '../api/role-permission';

const QUERY_KEY = 'role-permissions';

export function useRoleMenus(roleId: number) {
  return useQuery({
    queryKey: [QUERY_KEY, 'menus', roleId],
    queryFn: () => rolePermissionApi.getRoleMenus(roleId),
    enabled: !!roleId,
  });
}

export function useRoleDepts(roleId: number) {
  return useQuery({
    queryKey: [QUERY_KEY, 'depts', roleId],
    queryFn: () => rolePermissionApi.getRoleDepts(roleId),
    enabled: !!roleId,
  });
}

export function useAssignRoleMenus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, menuIds }: { roleId: number; menuIds: number[] }) =>
      rolePermissionApi.assignRoleMenus(roleId, menuIds),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, 'menus', variables.roleId] });
    },
  });
}

export function useAssignRoleDepts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, deptIds }: { roleId: number; deptIds: number[] }) =>
      rolePermissionApi.assignRoleDepts(roleId, deptIds),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, 'depts', variables.roleId] });
    },
  });
}
