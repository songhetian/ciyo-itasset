import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sysFileApi } from '../api/sys-file';
import type { SysFileQueryParams, UploadFileRequest } from '../api/sys-file';

const SYS_FILE_QUERY_KEY = 'sys-files';

export function useSysFiles(params?: SysFileQueryParams) {
  return useQuery({
    queryKey: [SYS_FILE_QUERY_KEY, params],
    queryFn: () => sysFileApi.getSysFiles(params),
  });
}

export function useSysFileById(id: number | null) {
  return useQuery({
    queryKey: [SYS_FILE_QUERY_KEY, id],
    queryFn: () => sysFileApi.getSysFileById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useUploadFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UploadFileRequest) => sysFileApi.uploadFile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SYS_FILE_QUERY_KEY] });
    },
  });
}

export function useDeleteSysFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => sysFileApi.deleteSysFile(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SYS_FILE_QUERY_KEY] });
    },
  });
}
