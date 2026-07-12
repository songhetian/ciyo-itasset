import { useQuery } from '@tanstack/react-query';
import { operationLogApi, type OperationLogListQuery } from '../api/operation-log';

const QUERY_KEY = 'operation-logs';

export function useOperationLogs(params: OperationLogListQuery) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => operationLogApi.getList(params),
  });
}

export function useOperationLog(id: number) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => operationLogApi.getById(id),
    enabled: !!id,
  });
}
