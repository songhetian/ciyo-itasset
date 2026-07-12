import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { deviceApi } from '../api/device';
import type { DeviceQueryParams, CreateDeviceRequest, UpdateDeviceRequest } from '../api/device';

const DEVICE_QUERY_KEY = 'devices';

export function useDevices(params?: DeviceQueryParams) {
  return useQuery({
    queryKey: [DEVICE_QUERY_KEY, params],
    queryFn: () => deviceApi.getDevices(params),
  });
}

export function useDeviceById(id: string) {
  return useQuery({
    queryKey: [DEVICE_QUERY_KEY, id],
    queryFn: () => deviceApi.getDeviceById(id),
    enabled: !!id,
  });
}

export function useCreateDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDeviceRequest) => deviceApi.createDevice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEVICE_QUERY_KEY] });
    },
  });
}

export function useUpdateDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDeviceRequest }) =>
      deviceApi.updateDevice(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEVICE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEVICE_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deviceApi.deleteDevice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEVICE_QUERY_KEY] });
    },
  });
}

export function useScrapDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) =>
      deviceApi.scrapDevice(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEVICE_QUERY_KEY] });
    },
  });
}
