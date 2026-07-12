import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useFaults', () => ({
  useFaults: vi.fn(),
  useDeleteFault: vi.fn(),
  useHandleFault: vi.fn(),
}));

describe('FaultList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useFaults } = await import('../../../hooks/useFaults');
    vi.mocked(useFaults).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { FaultList } = await import('../FaultList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultList)
      )
    );

    expect(screen.getByText('故障管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useFaults } = await import('../../../hooks/useFaults');
    vi.mocked(useFaults).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { FaultList } = await import('../FaultList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render fault table with data', async () => {
    const { useFaults, useDeleteFault, useHandleFault } = await import('../../../hooks/useFaults');

    vi.mocked(useFaults).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: '1',
              deviceId: 'd1',
              deviceName: 'MacBook Pro',
              deviceAssetNo: 'IT-001',
              title: '无法开机',
              description: '按下电源键无反应',
              severity: 'high',
              status: 'reported',
              reporter: '张三',
              reporterId: 'u1',
              reportedAt: '2024-01-15T08:00:00Z',
              handler: '',
              handlerId: '',
              handledAt: '',
              resolution: '',
              createdAt: '2024-01-15T08:00:00Z',
              updatedAt: '2024-01-15T08:00:00Z',
            },
          ],
          total: 1,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteFault).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useHandleFault).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { FaultList } = await import('../FaultList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('无法开机')).toBeInTheDocument();
      expect(screen.getByText('MacBook Pro')).toBeInTheDocument();
      expect(screen.getByText('IT-001')).toBeInTheDocument();
      expect(screen.getByText('张三')).toBeInTheDocument();
    });
  });

  it('should show severity and status tags', async () => {
    const { useFaults, useDeleteFault, useHandleFault } = await import('../../../hooks/useFaults');

    vi.mocked(useFaults).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: '1',
              deviceId: 'd1',
              deviceName: 'Test',
              deviceAssetNo: 'IT-001',
              title: 'Test Fault',
              description: 'desc',
              severity: 'critical',
              status: 'processing',
              reporter: '张三',
              reporterId: 'u1',
              reportedAt: '2024-01-15T08:00:00Z',
              handler: '李四',
              handlerId: 'u2',
              handledAt: '2024-01-16T08:00:00Z',
              resolution: '处理中',
              createdAt: '2024-01-15T08:00:00Z',
              updatedAt: '2024-01-16T08:00:00Z',
            },
          ],
          total: 1,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteFault).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useHandleFault).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { FaultList } = await import('../FaultList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('紧急')).toBeInTheDocument();
      expect(screen.getByText('处理中')).toBeInTheDocument();
    });
  });
});