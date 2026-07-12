import { describe, expect, it, beforeEach, vi } from 'vitest';
import { useStore } from '../index';

vi.mock('../../lib/request', () => ({
  removeToken: vi.fn(),
  setToken: vi.fn(),
  getToken: vi.fn(),
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Zustand Store', () => {
  beforeEach(() => {
    useStore.setState({
      userInfo: { permissions: {} },
      userLoading: false,
      token: null,
      settings: {
        colorWeek: false,
        navbar: true,
        menu: true,
        footer: true,
        themeColor: '#165DFF',
        menuWidth: 220,
      },
      theme: 'light',
      lang: 'zh-CN',
    });
  });

  test('初始化状态正确', () => {
    const state = useStore.getState();
    expect(state.userInfo).toEqual({ permissions: {} });
    expect(state.userLoading).toBe(false);
    expect(state.token).toBeNull();
    expect(state.settings?.themeColor).toBe('#165DFF');
    expect(state.theme).toBe('light');
    expect(state.lang).toBe('zh-CN');
  });

  test('updateUserInfo 更新用户信息', () => {
    const testUser = {
      userId: 1,
      userName: 'testuser',
      nickName: '测试用户',
      name: '测试用户',
      avatar: 'avatar.png',
      job: '开发',
      organization: '测试部门',
      location: '北京',
      email: 'test@test.com',
      deptId: 1,
      permissions: { 'device:read': ['read'] },
    };
    useStore.getState().updateUserInfo(testUser);
    expect(useStore.getState().userInfo).toEqual(testUser);
  });

  test('setUserLoading 更新加载状态', () => {
    useStore.getState().setUserLoading(true);
    expect(useStore.getState().userLoading).toBe(true);
    useStore.getState().setUserLoading(false);
    expect(useStore.getState().userLoading).toBe(false);
  });

  test('setToken 更新 token', () => {
    useStore.getState().setToken('test-token');
    expect(useStore.getState().token).toBe('test-token');
    useStore.getState().setToken(null);
    expect(useStore.getState().token).toBeNull();
  });

  test('setTheme 更新主题', () => {
    useStore.getState().setTheme('dark');
    expect(useStore.getState().theme).toBe('dark');
    useStore.getState().setTheme('light');
    expect(useStore.getState().theme).toBe('light');
  });

  test('setLang 更新语言', () => {
    useStore.getState().setLang('en-US');
    expect(useStore.getState().lang).toBe('en-US');
    useStore.getState().setLang('zh-CN');
    expect(useStore.getState().lang).toBe('zh-CN');
  });

  test('logout 清除用户信息和 token', () => {
    useStore.getState().updateUserInfo({
      name: '测试用户',
      permissions: { 'device:read': ['read'] },
    });
    useStore.getState().setToken('test-token');
    useStore.getState().logout();
    expect(useStore.getState().userInfo).toEqual({ permissions: {} });
    expect(useStore.getState().token).toBeNull();
    expect(useStore.getState().userLoading).toBe(false);
  });
});
