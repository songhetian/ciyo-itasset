import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dictDataApi } from '../api/dict-data';
import type { DictDataQueryParams, CreateDictDataRequest, UpdateDictDataRequest } from '../api/dict-data';

const DICT_DATA_QUERY_KEY = 'dictDatas';

export function useDictDatas(params?: DictDataQueryParams) {
  return useQuery({
    queryKey: [DICT_DATA_QUERY_KEY, params],
    queryFn: () => dictDataApi.getDictDatas(params),
  });
}

export function useDictDataById(id: number | null) {
  return useQuery({
    queryKey: [DICT_DATA_QUERY_KEY, id],
    queryFn: () => dictDataApi.getDictDataById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useDictDatasByType(dictType: string | null) {
  return useQuery({
    queryKey: [DICT_DATA_QUERY_KEY, 'byType', dictType],
    queryFn: () => dictDataApi.getDictDatasByType(dictType!),
    enabled: dictType !== null && dictType !== undefined,
  });
}

export function useCreateDictData() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDictDataRequest) => dictDataApi.createDictData(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DICT_DATA_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DICT_DATA_QUERY_KEY, 'byType', variables.dictType] });
    },
  });
}

export function useUpdateDictData() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDictDataRequest }) =>
      dictDataApi.updateDictData(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DICT_DATA_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DICT_DATA_QUERY_KEY, variables.id] });
      if (variables.data.dictType) {
        queryClient.invalidateQueries({ queryKey: [DICT_DATA_QUERY_KEY, 'byType', variables.data.dictType] });
      }
    },
  });
}

export function useDeleteDictData() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => dictDataApi.deleteDictData(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DICT_DATA_QUERY_KEY] });
    },
  });
}
