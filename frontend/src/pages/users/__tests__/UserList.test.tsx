import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { UserList } from '../UserList';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useUsers', () => ({
  useUsers: vi.fn(() => ({
    data: {
      data: {
        list: [
          {
            id: 1,
            userName: 'admin',
            nickName: '管理员',
            email: 'admin@example.com',
            phonenumber: '13800138000',
            status: '0',
            createTime: '2026-01-01 00:00:00',
            updateTime: '2026-01-01 00:00:00',
          },
        ],
        total: 1,
        pageNum: 1,
        pageSize: 20,
      },
    },
    isLoading: false,
  })),
  useCreateUser: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
  useUpdateUser: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
  useDeleteUser: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
  useResetPassword: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
}));

describe('UserList - Reset Password', () => {
  it('should render reset password button in action column', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(UserList)));
    const buttons = screen.getAllByText('重置密码');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('should open reset password modal when button clicked', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(UserList)));
    const buttons = screen.getAllByText('重置密码');
    fireEvent.click(buttons[0]);
    expect(screen.getByText('重置密码')).toBeInTheDocument();
  });

  it('should have password input field in modal', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(UserList)));
    const buttons = screen.getAllByText('重置密码');
    fireEvent.click(buttons[0]);
    expect(screen.getByPlaceholderText('请输入新密码…')).toBeInTheDocument();
  });

  it('should have confirm password input field in modal', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(UserList)));
    const buttons = screen.getAllByText('重置密码');
    fireEvent.click(buttons[0]);
    expect(screen.getByPlaceholderText('请确认新密码…')).toBeInTheDocument();
  });
});

describe('UserList - Change Status', () => {
  it('should render status switch in status column', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(UserList)));
    const switches = document.querySelectorAll('.arco-switch');
    expect(switches.length).toBeGreaterThan(0);
  });
});
