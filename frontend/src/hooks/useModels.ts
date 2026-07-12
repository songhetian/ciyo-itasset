import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { modelApi } from '../api/model';
import type { ModelQueryParams, CreateModelRequest, UpdateModelRequest } from '../api/model';

const MODEL_QUERY_KEY = 'models';

export function useModels(params?: ModelQueryParams) {
  return useQuery({
    queryKey: [MODEL_QUERY_KEY, params],
    queryFn: () => modelApi.getModels(params),
  });
}

export function useModelById(id: number | null) {
  return useQuery({
    queryKey: [MODEL_QUERY_KEY, id],
    queryFn: () => modelApi.getModelById(id!),
    enabled: !!id,
  });
}

export function useCreateModel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateModelRequest) => modelApi.createModel(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODEL_QUERY_KEY] });
    },
  });
}

export function useUpdateModel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateModelRequest }) =>
      modelApi.updateModel(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [MODEL_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MODEL_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteModel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => modelApi.deleteModel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODEL_QUERY_KEY] });
    },
  });
}
