import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import type { LoginRequest } from '../api/auth';
import { useStore } from '../store';
import { setToken as saveToken, removeToken } from '../lib/request';

const AUTH_QUERY_KEY = 'auth';

export function useLogin() {
  const queryClient = useQueryClient();
  const updateUserInfo = useStore((state) => state.updateUserInfo);
  const setToken = useStore((state) => state.setToken);

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (response) => {
      const { token } = response.data;
      saveToken(token);
      setToken(token);
      queryClient.invalidateQueries({ queryKey: [AUTH_QUERY_KEY, 'me'] });
    },
  });
}

export function useMe() {
  const updateUserInfo = useStore((state) => state.updateUserInfo);

  return useQuery({
    queryKey: [AUTH_QUERY_KEY, 'me'],
    queryFn: async () => {
      const response = await authApi.getMe();
      const user = response.data;
      updateUserInfo({
        userId: user.id,
        userName: user.userName,
        nickName: user.nickName,
        name: user.nickName || user.userName,
        email: user.email || undefined,
        deptId: user.deptId,
        dataScope: user.dataScope,
      });
      return user;
    },
  });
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
