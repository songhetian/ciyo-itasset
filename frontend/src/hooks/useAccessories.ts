import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accessoryApi } from '../api/accessory';
import type { AccessoryQueryParams, CreateAccessoryRequest, UpdateAccessoryRequest, StockAdjustRequest } from '../api/accessory';

const ACCESSORY_QUERY_KEY = 'accessories';

export function useAccessories(params?: AccessoryQueryParams) {
  return useQuery({
    queryKey: [ACCESSORY_QUERY_KEY, params],
    queryFn: () => accessoryApi.getAccessories(params),
  });
}

export function useAccessoryById(id: string) {
  return useQuery({
    queryKey: [ACCESSORY_QUERY_KEY, id],
    queryFn: () => accessoryApi.getAccessoryById(id),
    enabled: !!id,
  });
}

export function useCreateAccessory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAccessoryRequest) => accessoryApi.createAccessory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ACCESSORY_QUERY_KEY] });
    },
  });
}

export function useUpdateAccessory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAccessoryRequest }) =>
      accessoryApi.updateAccessory(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ACCESSORY_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ACCESSORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteAccessory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => accessoryApi.deleteAccessory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ACCESSORY_QUERY_KEY] });
    },
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: StockAdjustRequest }) =>
      accessoryApi.adjustStock(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ACCESSORY_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ACCESSORY_QUERY_KEY, variables.id] });
    },
  });
}