import { create } from 'zustand';
import defaultSettings from '../settings.json';
import { removeToken } from '../lib/request';

export interface UserInfo {
  id?: string;
  userId?: number;
  userName?: string;
  nickName?: string;
  name?: string;
  avatar?: string;
  job?: string;
  organization?: string;
  location?: string;
  email?: string;
  deptId?: number;
  dataScope?: string;
  permissions: Record<string, string[]>;
  roles?: string[];
}

export interface GlobalState {
  userInfo: UserInfo;
  userLoading: boolean;
  token: string | null;
  settings?: typeof defaultSettings;
  theme: string;
  lang: string;
  updateUserInfo: (userInfo: Partial<UserInfo>) => void;
  setUserLoading: (loading: boolean) => void;
  setToken: (token: string | null) => void;
  updateSettings: (settings: Partial<typeof defaultSettings>) => void;
  setTheme: (theme: string) => void;
  setLang: (lang: string) => void;
  logout: () => void;
}

export const useStore = create<GlobalState>((set) => ({
  userInfo: { permissions: {} },
  userLoading: false,
  token: null,
  settings: defaultSettings,
  theme: 'light',
  lang: 'zh-CN',
  updateUserInfo: (userInfo) => set((state) => ({ userInfo: { ...state.userInfo, ...userInfo } })),
  setUserLoading: (loading) => set({ userLoading: loading }),
  setToken: (token) => set({ token }),
  updateSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),
  setTheme: (theme) => set({ theme }),
  setLang: (lang) => set({ lang }),
  logout: () => {
    removeToken();
    set({ userInfo: { permissions: {} }, userLoading: false, token: null });
  },
}));

export default useStore;
