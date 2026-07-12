import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applyApi } from '../api/apply';
import type {
  ApplyQueryParams,
  CreateApplyRequest,
  ApproveApplyRequest,
  RejectApplyRequest,
} from '../api/apply';

const APPLY_QUERY_KEY = 'applications';

export function useApplications(params?: ApplyQueryParams) {
  return useQuery({
    queryKey: [APPLY_QUERY_KEY, params],
    queryFn: () => applyApi.getApplications(params),
  });
}

export function useApplicationById(id: number | null) {
  return useQuery({
    queryKey: [APPLY_QUERY_KEY, id],
    queryFn: () => applyApi.getApplicationById(id!),
    enabled: !!id,
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateApplyRequest) => applyApi.createApplication(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY] });
    },
  });
}

export function useApproveApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data?: ApproveApplyRequest }) =>
      applyApi.approveApplication(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY, variables.id] });
    },
  });
}

export function useRejectApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data?: RejectApplyRequest }) =>
      applyApi.rejectApplication(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY, variables.id] });
    },
  });
}

export function useCompleteApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => applyApi.completeApplication(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY, variables] });
    },
  });
}

export function useDeleteApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => applyApi.deleteApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [APPLY_QUERY_KEY] });
    },
  });
}
