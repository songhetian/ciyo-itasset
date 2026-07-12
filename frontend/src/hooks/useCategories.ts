import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '../api/category';
import type {
  CategoryQueryParams,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  CategoryType,
} from '../api/category';

const CATEGORY_QUERY_KEY = 'categories';

export function useCategories(params?: CategoryQueryParams) {
  return useQuery({
    queryKey: [CATEGORY_QUERY_KEY, 'list', params],
    queryFn: () => categoryApi.getCategories(params),
  });
}

export function useCategoryTree(categoryType?: CategoryType | string) {
  return useQuery({
    queryKey: [CATEGORY_QUERY_KEY, 'tree', categoryType],
    queryFn: () => categoryApi.getCategoryTree(categoryType),
  });
}

export function useCategoryById(id: number | null) {
  return useQuery({
    queryKey: [CATEGORY_QUERY_KEY, id],
    queryFn: () => categoryApi.getCategoryById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => categoryApi.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCategoryRequest }) =>
      categoryApi.updateCategory(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => categoryApi.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY] });
    },
  });
}
