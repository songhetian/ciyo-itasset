import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobApi } from '../api/job';
import type { JobQueryParams, CreateJobRequest, UpdateJobRequest } from '../api/job';

const JOB_QUERY_KEY = 'jobs';

export function useJobs(params?: JobQueryParams) {
  return useQuery({
    queryKey: [JOB_QUERY_KEY, params],
    queryFn: () => jobApi.getJobs(params),
  });
}

export function useJobById(id: number | null) {
  return useQuery({
    queryKey: [JOB_QUERY_KEY, id],
    queryFn: () => jobApi.getJobById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateJobRequest) => jobApi.createJob(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOB_QUERY_KEY] });
    },
  });
}

export function useUpdateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateJobRequest }) =>
      jobApi.updateJob(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [JOB_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [JOB_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => jobApi.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOB_QUERY_KEY] });
    },
  });
}

export function useRunJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => jobApi.runJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOB_QUERY_KEY] });
    },
  });
}

export function usePauseJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => jobApi.pauseJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOB_QUERY_KEY] });
    },
  });
}

export function useResumeJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => jobApi.resumeJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOB_QUERY_KEY] });
    },
  });
}
