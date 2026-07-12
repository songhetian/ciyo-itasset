import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { authApi } from '../api/auth';
import type { LoginRequest } from '../api/auth';
import { useStore } from '../store';
import { setToken as saveToken, removeToken } from '../lib/request';

const AUTH_QUERY_KEY = 'auth';

export function useLogin() {
  const setToken = useStore((state) => state.setToken);

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (response) => {
      const { token } = response.data;
      saveToken(token);
      setToken(token);
    },
  });
}

export function useMe(options?: { enabled?: boolean }) {
  const updateUserInfo = useStore((state) => state.updateUserInfo);
  const enabled = options?.enabled ?? false;

  const query = useQuery({
    queryKey: [AUTH_QUERY_KEY, 'me'],
    queryFn: () => authApi.getMe(),
    enabled,
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  // 用 useEffect 同步到 store，避免 render 阶段更新 store 导致循环
  useEffect(() => {
    if (query.data) {
      const user = query.data.data;
      updateUserInfo({
        userId: user.id,
        userName: user.userName,
        nickName: user.nickName,
        name: user.nickName || user.userName,
        email: user.email || undefined,
        deptId: user.deptId,
        dataScope: user.dataScope,
      });
    }
  }, [query.data]);

  return query;
}

export function useLogout() {
  const queryClient = useQueryClient();
  const logout = useStore((state) => state.logout);

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      removeToken();
      logout();
      queryClient.clear();
    },
  });
}
