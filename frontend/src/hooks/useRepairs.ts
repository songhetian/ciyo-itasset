import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { repairApi } from '../api/repair';
import type { RepairQueryParams, CreateRepairRequest, UpdateRepairRequest, ApproveRepairRequest } from '../api/repair';

const REPAIR_QUERY_KEY = 'repairs';

export function useRepairs(params?: RepairQueryParams) {
  return useQuery({
    queryKey: [REPAIR_QUERY_KEY, params],
    queryFn: () => repairApi.getRepairs(params),
  });
}

export function useRepairById(id: string) {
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
    mutationFn: ({ id, data }: { id: string; data: UpdateRepairRequest }) =>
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
    mutationFn: (id: string) => repairApi.deleteRepair(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY] });
    },
  });
}

export function useApproveRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ApproveRepairRequest }) =>
      repairApi.approveRepair(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [REPAIR_QUERY_KEY, variables.id] });
    },
  });
}