import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { allocationApi } from '../api/allocation';
import type { AllocationQueryParams, CreateAllocationRequest, UpdateAllocationRequest } from '../api/allocation';

const ALLOCATION_QUERY_KEY = 'allocations';

export function useAllocations(params?: AllocationQueryParams) {
  return useQuery({
    queryKey: [ALLOCATION_QUERY_KEY, params],
    queryFn: () => allocationApi.getAllocations(params),
  });
}

export function useAllocationById(id: number | null) {
  return useQuery({
    queryKey: [ALLOCATION_QUERY_KEY, id],
    queryFn: () => allocationApi.getAllocationById(id!),
    enabled: !!id,
  });
}

export function useCreateAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAllocationRequest) => allocationApi.createAllocation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ALLOCATION_QUERY_KEY] });
    },
  });
}

export function useUpdateAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAllocationRequest }) =>
      allocationApi.updateAllocation(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ALLOCATION_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ALLOCATION_QUERY_KEY, variables.id] });
    },
  });
}

export function useReturnAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => allocationApi.returnAllocation(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ALLOCATION_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ALLOCATION_QUERY_KEY, variables] });
    },
  });
}

export function useDeleteAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => allocationApi.deleteAllocation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ALLOCATION_QUERY_KEY] });
    },
  });
}
