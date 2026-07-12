import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { operLogApi, type OperLogListQuery } from '../api/oper-log';

const QUERY_KEY = 'oper-logs';

export function useOperLogs(params: OperLogListQuery) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => operLogApi.getList(params),
  });
}

export function useOperLog(id: number) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => operLogApi.getById(id),
    enabled: !!id,
  });
}

export function useRemoveOperLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => operLogApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useClearOperLogs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => operLogApi.clearAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}
