import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useRepairs', () => ({
  useRepairs: vi.fn(),
  useDeleteRepair: vi.fn(),
  useApproveRepair: vi.fn(),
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
    const { useRepairs, useDeleteRepair, useApproveRepair } = await import('../../../hooks/useRepairs');

    vi.mocked(useRepairs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: '1',
              deviceId: 'd1',
              deviceName: 'MacBook Pro',
              deviceAssetNo: 'IT-001',
              faultId: 'f1',
              faultTitle: '无法开机',
              title: '更换主板',
              description: '需要更换主板',
              status: 'pending',
              priority: 'high',
              applicant: '张三',
              applicantId: 'u1',
              appliedAt: '2024-01-15T08:00:00Z',
              approver: '',
              approverId: '',
              approvedAt: '',
              approvalComment: '',
              repairPerson: '',
              expectedCost: 5000,
              actualCost: 0,
              expectedCompleteDate: '2024-01-20',
              actualCompleteDate: '',
              repairResult: '',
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

    vi.mocked(useDeleteRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useApproveRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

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

  it('should show status and priority tags', async () => {
    const { useRepairs, useDeleteRepair, useApproveRepair } = await import('../../../hooks/useRepairs');

    vi.mocked(useRepairs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: '1',
              deviceId: 'd1',
              deviceName: 'Test',
              deviceAssetNo: 'IT-001',
              faultId: 'f1',
              faultTitle: 'Test',
              title: 'Test Repair',
              description: 'desc',
              status: 'in_repair',
              priority: 'urgent',
              applicant: '张三',
              applicantId: 'u1',
              appliedAt: '2024-01-15T08:00:00Z',
              approver: '王五',
              approverId: 'u3',
              approvedAt: '2024-01-16T08:00:00Z',
              approvalComment: '同意',
              repairPerson: '李四',
              expectedCost: 5000,
              actualCost: 0,
              expectedCompleteDate: '2024-01-20',
              actualCompleteDate: '',
              repairResult: '',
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

    vi.mocked(useDeleteRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useApproveRepair).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { RepairList } = await import('../RepairList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('维修中')).toBeInTheDocument();
      expect(screen.getByText('紧急')).toBeInTheDocument();
    });
  });
});