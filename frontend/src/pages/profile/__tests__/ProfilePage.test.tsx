import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProfilePage } from '../ProfilePage';
import { useStore } from '../../../store';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useUsers', () => ({
  useProfile: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        userName: 'admin',
        nickName: '管理员',
        email: 'admin@example.com',
        phonenumber: '13800138000',
        status: '0',
        createTime: '2026-01-01 00:00:00',
        updateTime: '2026-01-01 00:00:00',
      },
    },
    isLoading: false,
  })),
  useUpdateProfile: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
  useChangePassword: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
}));

vi.mock('../../../lib/request', () => ({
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

describe('ProfilePage', () => {
  beforeEach(() => {
    useStore.setState({
      userInfo: {
        userId: 1,
        userName: 'admin',
        nickName: '管理员',
        name: '管理员',
        email: 'admin@example.com',
        permissions: {},
      },
      userLoading: false,
      token: 'test-token',
    });
  });

  it('should render page title', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(ProfilePage)));
    expect(screen.getByText('管理员')).toBeInTheDocument();
  });

  it('should render basic info tab', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(ProfilePage)));
    expect(screen.getByText('基本信息')).toBeInTheDocument();
  });

  it('should render change password tab', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(ProfilePage)));
    expect(screen.getByText('修改密码')).toBeInTheDocument();
  });
});
