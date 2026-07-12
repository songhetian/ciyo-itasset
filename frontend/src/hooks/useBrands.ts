import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi } from '../api/brand';
import type { BrandQueryParams, CreateBrandRequest, UpdateBrandRequest } from '../api/brand';

const BRAND_QUERY_KEY = 'brands';

export function useBrands(params?: BrandQueryParams) {
  return useQuery({
    queryKey: [BRAND_QUERY_KEY, params],
    queryFn: () => brandApi.getBrands(params),
  });
}

export function useBrandById(id: number | null) {
  return useQuery({
    queryKey: [BRAND_QUERY_KEY, id],
    queryFn: () => brandApi.getBrandById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBrandRequest) => brandApi.createBrand(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BRAND_QUERY_KEY] });
    },
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateBrandRequest }) =>
      brandApi.updateBrand(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [BRAND_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [BRAND_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => brandApi.deleteBrand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BRAND_QUERY_KEY] });
    },
  });
}
