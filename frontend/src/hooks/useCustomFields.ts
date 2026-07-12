import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customFieldApi } from '../api/custom-field';
import type { CustomFieldQueryParams, CreateCustomFieldRequest, UpdateCustomFieldRequest } from '../api/custom-field';

const CUSTOM_FIELD_QUERY_KEY = 'customFields';

export function useCustomFields(params?: CustomFieldQueryParams) {
  return useQuery({
    queryKey: [CUSTOM_FIELD_QUERY_KEY, params],
    queryFn: () => customFieldApi.getCustomFields(params),
  });
}

export function useCustomFieldById(id: number | null) {
  return useQuery({
    queryKey: [CUSTOM_FIELD_QUERY_KEY, id],
    queryFn: () => customFieldApi.getCustomFieldById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateCustomField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCustomFieldRequest) => customFieldApi.createCustomField(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FIELD_QUERY_KEY] });
    },
  });
}

export function useUpdateCustomField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCustomFieldRequest }) =>
      customFieldApi.updateCustomField(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FIELD_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FIELD_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteCustomField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => customFieldApi.deleteCustomField(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FIELD_QUERY_KEY] });
    },
  });
}
