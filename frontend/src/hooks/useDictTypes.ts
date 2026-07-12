import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dictTypeApi } from '../api/dict-type';
import type { DictTypeQueryParams, CreateDictTypeRequest, UpdateDictTypeRequest } from '../api/dict-type';

const DICT_TYPE_QUERY_KEY = 'dictTypes';

export function useDictTypes(params?: DictTypeQueryParams) {
  return useQuery({
    queryKey: [DICT_TYPE_QUERY_KEY, params],
    queryFn: () => dictTypeApi.getDictTypes(params),
  });
}

export function useDictTypeById(id: number | null) {
  return useQuery({
    queryKey: [DICT_TYPE_QUERY_KEY, id],
    queryFn: () => dictTypeApi.getDictTypeById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateDictType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDictTypeRequest) => dictTypeApi.createDictType(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DICT_TYPE_QUERY_KEY] });
    },
  });
}

export function useUpdateDictType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDictTypeRequest }) =>
      dictTypeApi.updateDictType(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DICT_TYPE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DICT_TYPE_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteDictType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => dictTypeApi.deleteDictType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DICT_TYPE_QUERY_KEY] });
    },
  });
}
