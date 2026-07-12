import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loginLogApi, type LoginLogListQuery } from '../api/login-log';

const QUERY_KEY = 'login-logs';

export function useLoginLogs(params: LoginLogListQuery) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => loginLogApi.getList(params),
  });
}

export function useClearLoginLogs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => loginLogApi.clearAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}
