import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { deviceUpgradeApi } from '../api/device-upgrade';
import type { DeviceUpgradeQueryParams, CreateDeviceUpgradeRequest } from '../api/device-upgrade';

const DEVICE_UPGRADE_QUERY_KEY = 'device-upgrades';

export function useDeviceUpgrades(params?: DeviceUpgradeQueryParams) {
  return useQuery({
    queryKey: [DEVICE_UPGRADE_QUERY_KEY, params],
    queryFn: () => deviceUpgradeApi.getUpgrades(params),
  });
}

export function useDeviceUpgradeById(id: number | null) {
  return useQuery({
    queryKey: [DEVICE_UPGRADE_QUERY_KEY, id],
    queryFn: () => deviceUpgradeApi.getUpgradeById(id!),
    enabled: !!id,
  });
}

export function useCreateDeviceUpgrade() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDeviceUpgradeRequest) => deviceUpgradeApi.createUpgrade(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEVICE_UPGRADE_QUERY_KEY] });
    },
  });
}

export function useDeleteDeviceUpgrade() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deviceUpgradeApi.deleteUpgrade(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEVICE_UPGRADE_QUERY_KEY] });
    },
  });
}
