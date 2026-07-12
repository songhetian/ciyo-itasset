import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stocktakeApi } from '../api/stocktake';
import type { StocktakeQueryParams, CreateStocktakeRequest, UpdateStocktakeRequest, ScanDeviceRequest } from '../api/stocktake';

const STOCKTAKE_QUERY_KEY = 'stocktakes';

export function useStocktakes(params?: StocktakeQueryParams) {
  return useQuery({
    queryKey: [STOCKTAKE_QUERY_KEY, params],
    queryFn: () => stocktakeApi.getStocktakes(params),
  });
}

export function useStocktakeById(id: number | null) {
  return useQuery({
    queryKey: [STOCKTAKE_QUERY_KEY, id],
    queryFn: () => stocktakeApi.getStocktakeById(id!),
    enabled: !!id,
  });
}

export function useCreateStocktake() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateStocktakeRequest) => stocktakeApi.createStocktake(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STOCKTAKE_QUERY_KEY] });
    },
  });
}

export function useUpdateStocktake() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateStocktakeRequest }) =>
      stocktakeApi.updateStocktake(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [STOCKTAKE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [STOCKTAKE_QUERY_KEY, variables.id] });
    },
  });
}

export function useScanDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, deviceNo }: { id: number; deviceNo: string }) =>
      stocktakeApi.scanDevice(id, deviceNo),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [STOCKTAKE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [STOCKTAKE_QUERY_KEY, variables.id] });
    },
  });
}

export function useCloseStocktake() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => stocktakeApi.closeStocktake(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [STOCKTAKE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [STOCKTAKE_QUERY_KEY, variables] });
    },
  });
}
