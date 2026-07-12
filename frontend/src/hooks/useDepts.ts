import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { deptApi } from '../api/dept';
import type { CreateDeptRequest, UpdateDeptRequest } from '../api/dept';

const DEPT_QUERY_KEY = 'depts';

export function useDeptTree() {
  return useQuery({
    queryKey: [DEPT_QUERY_KEY, 'tree'],
    queryFn: () => deptApi.getTree(),
  });
}

export function useDeptById(id: number | null) {
  return useQuery({
    queryKey: [DEPT_QUERY_KEY, id],
    queryFn: () => deptApi.getById(id!),
    enabled: !!id,
  });
}

export function useCreateDept() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDeptRequest) => deptApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEPT_QUERY_KEY] });
    },
  });
}

export function useUpdateDept() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDeptRequest }) =>
      deptApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEPT_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEPT_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteDept() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deptApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEPT_QUERY_KEY] });
    },
  });
}
