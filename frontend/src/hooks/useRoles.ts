import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roleApi } from '../api/role';
import type { RoleQueryParams, CreateRoleRequest, UpdateRoleRequest } from '../api/role';

const ROLE_QUERY_KEY = 'roles';

export function useRoles(params?: RoleQueryParams) {
  return useQuery({
    queryKey: [ROLE_QUERY_KEY, params],
    queryFn: () => roleApi.getRoles(params),
  });
}

export function useRoleById(id: number | null) {
  return useQuery({
    queryKey: [ROLE_QUERY_KEY, id],
    queryFn: () => roleApi.getRoleById(id!),
    enabled: !!id,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRoleRequest) => roleApi.createRole(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY] });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateRoleRequest }) =>
      roleApi.updateRole(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => roleApi.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY] });
    },
  });
}

export function useRoleMenus(roleId: number | null) {
  return useQuery({
    queryKey: [ROLE_QUERY_KEY, roleId, 'menus'],
    queryFn: () => roleApi.getRoleMenus(roleId!),
    enabled: !!roleId,
  });
}

export function useAssignRoleMenus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, menuIds }: { id: number; menuIds: number[] }) =>
      roleApi.assignRoleMenus(id, menuIds),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY, variables.id, 'menus'] });
    },
  });
}

export function useRoleDepts(roleId: number | null) {
  return useQuery({
    queryKey: [ROLE_QUERY_KEY, roleId, 'depts'],
    queryFn: () => roleApi.getRoleDepts(roleId!),
    enabled: !!roleId,
  });
}

export function useAssignRoleDepts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, deptIds }: { id: number; deptIds: number[] }) =>
      roleApi.assignRoleDepts(id, deptIds),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY, variables.id, 'depts'] });
    },
  });
}
