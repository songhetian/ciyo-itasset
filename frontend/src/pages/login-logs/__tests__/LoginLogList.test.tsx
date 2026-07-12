import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoginLogList } from '../LoginLogList';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useLoginLogs', () => ({
  useLoginLogs: vi.fn(() => ({
    data: {
      data: {
        list: [
          {
            id: 1,
            userName: 'admin',
            ipaddr: '127.0.0.1',
            status: '0',
            loginTime: '2026-07-10T10:00:00Z',
            msg: '登录成功',
          },
        ],
        total: 1,
        pageNum: 1,
        pageSize: 20,
      },
    },
    isLoading: false,
    refetch: vi.fn(),
  })),
  useClearLoginLogs: vi.fn(() => ({
    mutate: vi.fn(),
    isLoading: false,
  })),
}));

describe('LoginLogList Page', () => {
  it('should render page title', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(LoginLogList)));
    expect(screen.getByText('登录日志')).toBeInTheDocument();
  });

  it('should render search input', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(LoginLogList)));
    expect(screen.getByPlaceholderText('用户名')).toBeInTheDocument();
  });

  it('should render table with log data', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(LoginLogList)));
    expect(screen.getByText('admin')).toBeInTheDocument();
  });

  it('should render clear button', () => {
    render(React.createElement(BrowserRouter, null, React.createElement(LoginLogList)));
    expect(screen.getByText('清空')).toBeInTheDocument();
  });
});
