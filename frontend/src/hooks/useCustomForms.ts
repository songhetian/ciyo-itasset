import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customFormApi } from '../api/custom-form';
import type { CustomFormQueryParams, CreateCustomFormRequest, UpdateCustomFormRequest } from '../api/custom-form';

const CUSTOM_FORM_QUERY_KEY = 'customForms';

export function useCustomForms(params?: CustomFormQueryParams) {
  return useQuery({
    queryKey: [CUSTOM_FORM_QUERY_KEY, params],
    queryFn: () => customFormApi.getCustomForms(params),
  });
}

export function useCustomFormById(id: number | null) {
  return useQuery({
    queryKey: [CUSTOM_FORM_QUERY_KEY, id],
    queryFn: () => customFormApi.getCustomFormById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateCustomForm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCustomFormRequest) => customFormApi.createCustomForm(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FORM_QUERY_KEY] });
    },
  });
}

export function useUpdateCustomForm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCustomFormRequest }) =>
      customFormApi.updateCustomForm(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FORM_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FORM_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteCustomForm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => customFormApi.deleteCustomForm(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CUSTOM_FORM_QUERY_KEY] });
    },
  });
}
