import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { configApi } from '../api/config';
import type { ConfigQueryParams, CreateConfigRequest, UpdateConfigRequest } from '../api/config';

const CONFIG_QUERY_KEY = 'configs';

export function useConfigs(params?: ConfigQueryParams) {
  return useQuery({
    queryKey: [CONFIG_QUERY_KEY, params],
    queryFn: () => configApi.getConfigs(params),
  });
}

export function useConfigById(id: number | null) {
  return useQuery({
    queryKey: [CONFIG_QUERY_KEY, id],
    queryFn: () => configApi.getConfigById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateConfigRequest) => configApi.createConfig(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONFIG_QUERY_KEY] });
    },
  });
}

export function useUpdateConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateConfigRequest }) =>
      configApi.updateConfig(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CONFIG_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [CONFIG_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => configApi.deleteConfig(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONFIG_QUERY_KEY] });
    },
  });
}
