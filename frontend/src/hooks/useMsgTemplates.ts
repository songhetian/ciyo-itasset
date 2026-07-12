import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { msgTemplateApi } from '../api/msg-template';
import type { MsgTemplateQueryParams, CreateMsgTemplateRequest, UpdateMsgTemplateRequest } from '../api/msg-template';

const MSG_TEMPLATE_QUERY_KEY = 'msg-templates';

export function useMsgTemplates(params?: MsgTemplateQueryParams) {
  return useQuery({
    queryKey: [MSG_TEMPLATE_QUERY_KEY, params],
    queryFn: () => msgTemplateApi.getMsgTemplates(params),
  });
}

export function useMsgTemplateById(id: number | null) {
  return useQuery({
    queryKey: [MSG_TEMPLATE_QUERY_KEY, id],
    queryFn: () => msgTemplateApi.getMsgTemplateById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateMsgTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMsgTemplateRequest) => msgTemplateApi.createMsgTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MSG_TEMPLATE_QUERY_KEY] });
    },
  });
}

export function useUpdateMsgTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateMsgTemplateRequest }) =>
      msgTemplateApi.updateMsgTemplate(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [MSG_TEMPLATE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MSG_TEMPLATE_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteMsgTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => msgTemplateApi.deleteMsgTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MSG_TEMPLATE_QUERY_KEY] });
    },
  });
}
