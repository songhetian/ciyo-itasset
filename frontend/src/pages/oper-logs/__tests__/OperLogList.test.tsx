import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useOperLogs', () => ({
  useOperLogs: vi.fn(),
  useOperLog: vi.fn(),
  useRemoveOperLog: vi.fn(),
  useClearOperLogs: vi.fn(),
}));

describe('OperLogList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useOperLogs, useOperLog, useRemoveOperLog, useClearOperLogs } = await import('../../../hooks/useOperLogs');
    
    vi.mocked(useOperLogs).mockReturnValue({
      data: undefined,
      isLoading: true,
      refetch: vi.fn(),
    } as any);
    
    vi.mocked(useOperLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);
    
    vi.mocked(useRemoveOperLog).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);
    
    vi.mocked(useClearOperLogs).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);

    const { OperLogList } = await import('../OperLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperLogList)
      )
    );

    expect(screen.getByText('系统操作日志')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useOperLogs, useOperLog, useRemoveOperLog, useClearOperLogs } = await import('../../../hooks/useOperLogs');
    
    vi.mocked(useOperLogs).mockReturnValue({
      data: undefined,
      isLoading: true,
      refetch: vi.fn(),
    } as any);
    
    vi.mocked(useOperLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);
    
    vi.mocked(useRemoveOperLog).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);
    
    vi.mocked(useClearOperLogs).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);

    const { OperLogList } = await import('../OperLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperLogList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render search inputs', async () => {
    const { useOperLogs, useOperLog, useRemoveOperLog, useClearOperLogs } = await import('../../../hooks/useOperLogs');
    
    vi.mocked(useOperLogs).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      refetch: vi.fn(),
    } as any);
    
    vi.mocked(useOperLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);
    
    vi.mocked(useRemoveOperLog).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);
    
    vi.mocked(useClearOperLogs).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);

    const { OperLogList } = await import('../OperLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('模块名称')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('操作人')).toBeInTheDocument();
    });
  });

  it('should render table with log data', async () => {
    const { useOperLogs, useOperLog, useRemoveOperLog, useClearOperLogs } = await import('../../../hooks/useOperLogs');
    
    vi.mocked(useOperLogs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              title: '用户管理',
              businessType: 0,
              method: 'com.ciyo.controller.UserController.list()',
              requestMethod: 'GET',
              operatorType: 0,
              operName: 'admin',
              deptName: '研发部',
              operUrl: '/api/users',
              operIp: '127.0.0.1',
              operLocation: '内网IP',
              operParam: '{}',
              jsonResult: '{"code":200}',
              status: 0,
              errorMsg: '',
              operTime: '2026-07-10T10:00:00Z',
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      refetch: vi.fn(),
    } as any);
    
    vi.mocked(useOperLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);
    
    vi.mocked(useRemoveOperLog).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);
    
    vi.mocked(useClearOperLogs).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);

    const { OperLogList } = await import('../OperLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('admin')).toBeInTheDocument();
      expect(screen.getByText('用户管理')).toBeInTheDocument();
    });
  });

  it('should render clear button', async () => {
    const { useOperLogs, useOperLog, useRemoveOperLog, useClearOperLogs } = await import('../../../hooks/useOperLogs');
    
    vi.mocked(useOperLogs).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      refetch: vi.fn(),
    } as any);
    
    vi.mocked(useOperLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);
    
    vi.mocked(useRemoveOperLog).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);
    
    vi.mocked(useClearOperLogs).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);

    const { OperLogList } = await import('../OperLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('清空')).toBeInTheDocument();
    });
  });

  it('should render search and reset buttons', async () => {
    const { useOperLogs, useOperLog, useRemoveOperLog, useClearOperLogs } = await import('../../../hooks/useOperLogs');
    
    vi.mocked(useOperLogs).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      refetch: vi.fn(),
    } as any);
    
    vi.mocked(useOperLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);
    
    vi.mocked(useRemoveOperLog).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);
    
    vi.mocked(useClearOperLogs).mockReturnValue({
      mutate: vi.fn(),
      isLoading: false,
    } as any);

    const { OperLogList } = await import('../OperLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('搜索')).toBeInTheDocument();
      expect(screen.getByText('重置')).toBeInTheDocument();
    });
  });
});
