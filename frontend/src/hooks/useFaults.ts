import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { faultApi } from '../api/fault';
import type { FaultQueryParams, CreateFaultRequest, UpdateFaultRequest, HandleFaultRequest } from '../api/fault';

const FAULT_QUERY_KEY = 'faults';

export function useFaults(params?: FaultQueryParams) {
  return useQuery({
    queryKey: [FAULT_QUERY_KEY, params],
    queryFn: () => faultApi.getFaults(params),
  });
}

export function useFaultById(id: number) {
  return useQuery({
    queryKey: [FAULT_QUERY_KEY, id],
    queryFn: () => faultApi.getFaultById(id),
    enabled: !!id,
  });
}

export function useCreateFault() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateFaultRequest) => faultApi.createFault(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FAULT_QUERY_KEY] });
    },
  });
}

export function useUpdateFault() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateFaultRequest }) =>
      faultApi.updateFault(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [FAULT_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FAULT_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteFault() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => faultApi.deleteFault(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FAULT_QUERY_KEY] });
    },
  });
}

export function useHandleFault() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: HandleFaultRequest }) =>
      faultApi.handleFault(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [FAULT_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FAULT_QUERY_KEY, variables.id] });
    },
  });
}
