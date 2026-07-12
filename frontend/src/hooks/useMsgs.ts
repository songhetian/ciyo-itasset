import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { msgApi } from '../api/msg';
import type { MsgQueryParams, CreateMsgRequest, UpdateMsgRequest } from '../api/msg';

const MSG_QUERY_KEY = 'msgs';

export function useMsgs(params?: MsgQueryParams) {
  return useQuery({
    queryKey: [MSG_QUERY_KEY, params],
    queryFn: () => msgApi.getMsgs(params),
  });
}

export function useMsgById(id: number | null) {
  return useQuery({
    queryKey: [MSG_QUERY_KEY, id],
    queryFn: () => msgApi.getMsgById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateMsg() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMsgRequest) => msgApi.createMsg(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MSG_QUERY_KEY] });
    },
  });
}

export function useUpdateMsg() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateMsgRequest }) =>
      msgApi.updateMsg(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [MSG_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MSG_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteMsg() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => msgApi.deleteMsg(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MSG_QUERY_KEY] });
    },
  });
}
