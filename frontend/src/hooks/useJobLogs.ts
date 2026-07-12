import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobLogApi } from '../api/job-log';
import type { JobLogQueryParams } from '../api/job-log';

const JOB_LOG_QUERY_KEY = 'job-logs';

export function useJobLogs(params?: JobLogQueryParams) {
  return useQuery({
    queryKey: [JOB_LOG_QUERY_KEY, params],
    queryFn: () => jobLogApi.getJobLogs(params),
  });
}

export function useJobLogById(id: number | null) {
  return useQuery({
    queryKey: [JOB_LOG_QUERY_KEY, id],
    queryFn: () => jobLogApi.getJobLogById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useDeleteJobLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => jobLogApi.deleteJobLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOB_LOG_QUERY_KEY] });
    },
  });
}

export function useClearJobLogs() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => jobLogApi.clearJobLogs(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOB_LOG_QUERY_KEY] });
    },
  });
}
