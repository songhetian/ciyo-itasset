import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useRepairs', () => ({
  useRepairs: vi.fn(),
  useDeleteRepair: vi.fn(),
  useStartRepair: vi.fn(),
  useCompleteRepair: vi.fn(),
}));

describe('RepairList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useRepairs } = await import('../../../hooks/useRepairs');
    vi.mocked(useRepairs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { RepairList } = await import('../RepairList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairList)
      )
    );

    expect(screen.getByText('维修管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useRepairs } = await import('../../../hooks/useRepairs');
    vi.mocked(useRepairs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { RepairList } = await import('../RepairList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render repair table with data', async () => {
    const { useRepairs, useDeleteRepair, useStartRepair, useCompleteRepair } = await import('../../../hooks/useRepairs');

    vi.mocked(useRepairs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              deviceId: 1,
              deviceName: 'MacBook Pro',
              deviceNo: 'IT-001',
              failureId: 1,
              failureName: '无法开机',
              maintenanceType: '更换主板',
              description: '需要更换主板',
              status: 'pending',
              assigneeId: 1,
              assigneeName: '张三',
              completeTime: null,
              createTime: '2024-01-15T08:00:00Z',
              updateTime: '2024-01-15T08:00:00Z',
            },
          ],
          total: 1,
          pageNum: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useStartRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCompleteRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RepairList } = await import('../RepairList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('更换主板')).toBeInTheDocument();
      expect(screen.getByText('MacBook Pro')).toBeInTheDocument();
      expect(screen.getByText('IT-001')).toBeInTheDocument();
      expect(screen.getByText('张三')).toBeInTheDocument();
    });
  });

  it('should show status tags', async () => {
    const { useRepairs, useDeleteRepair, useStartRepair, useCompleteRepair } = await import('../../../hooks/useRepairs');

    vi.mocked(useRepairs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              deviceId: 1,
              deviceName: 'Test',
              deviceNo: 'IT-001',
              failureId: 1,
              failureName: 'Test',
              maintenanceType: 'Test Repair',
              description: 'desc',
              status: 'in_progress',
              assigneeId: 1,
              assigneeName: '张三',
              completeTime: null,
              createTime: '2024-01-15T08:00:00Z',
              updateTime: '2024-01-16T08:00:00Z',
            },
          ],
          total: 1,
          pageNum: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useStartRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCompleteRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RepairList } = await import('../RepairList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('维修中')).toBeInTheDocument();
    });
  });
});