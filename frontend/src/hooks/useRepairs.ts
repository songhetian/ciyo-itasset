import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { repairApi } from '../api/repair';
import type { RepairQueryParams, CreateRepairRequest, UpdateRepairRequest } from '../api/repair';

const REPAIR_QUERY_KEY = 'repairs';

export function useRepairs(params?: RepairQueryParams) {
  return useQuery({
    queryKey: [REPAIR_QUERY_KEY, params],
    queryFn: () => repairApi.getRepairs(params),
  });
}

export function useRepairById(id: number) {
  return useQuery({
    queryKey: [REPAIR_QUERY_KEY, id],
    queryFn: () => repairApi.getRepairById(id),
    enabled: !!id,
  });
}

export function useCreateRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRepairRequest) => repairApi.createRepair(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY] });
    },
  });
}

export function useUpdateRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateRepairRequest }) =>
      repairApi.updateRepair(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => repairApi.deleteRepair(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY] });
    },
  });
}

export function useStartRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => repairApi.startRepair(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY, id] });
    },
  });
}

export function useCompleteRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => repairApi.completeRepair(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY, id] });
    },
  });
}
