import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

const mockSetParams = vi.fn();
const mockSearchParamsState = {
  applyType: '',
  status: '',
  pageNum: 1,
  pageSize: 20,
};

vi.mock('../../../hooks/useApplications', () => ({
  useApplications: vi.fn(),
  useCreateApplication: vi.fn(),
  useApproveApplication: vi.fn(),
  useRejectApplication: vi.fn(),
  useCompleteApplication: vi.fn(),
  useDeleteApplication: vi.fn(),
}));

vi.mock('../../../hooks/useSearchParams', () => ({
  useSearchParams: vi.fn(() => [mockSearchParamsState, mockSetParams]),
}));

describe('ApplyList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsState.applyType = '';
    mockSearchParamsState.status = '';
    mockSearchParamsState.pageNum = 1;
    mockSearchParamsState.pageSize = 20;
  });

  it('should render page title', async () => {
    const { useApplications, useCreateApplication, useApproveApplication, useRejectApplication, useCompleteApplication, useDeleteApplication } = await import('../../../hooks/useApplications');
    vi.mocked(useApplications).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useApproveApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRejectApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCompleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ApplyList } = await import('../ApplyList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ApplyList)
      )
    );

    expect(screen.getByText('申请管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useApplications, useCreateApplication, useApproveApplication, useRejectApplication, useCompleteApplication, useDeleteApplication } = await import('../../../hooks/useApplications');
    vi.mocked(useApplications).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useApproveApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRejectApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCompleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ApplyList } = await import('../ApplyList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ApplyList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render table with data', async () => {
    const { useApplications, useCreateApplication, useApproveApplication, useRejectApplication, useCompleteApplication, useDeleteApplication } = await import('../../../hooks/useApplications');

    vi.mocked(useApplications).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              applyNo: 'APPLY-20240115-001',
              applyType: 'device',
              assetId: 10,
              quantity: 1,
              status: 'pending',
              description: '申请领用一台笔记本电脑',
              approvalNote: '',
              createdAt: '2024-01-15T08:00:00Z',
              approvalTime: '',
            },
            {
              id: 2,
              applyNo: 'APPLY-20240116-002',
              applyType: 'accessory',
              assetId: 20,
              quantity: 3,
              status: 'approved',
              description: '申领键盘鼠标配件',
              approvalNote: '同意',
              createdAt: '2024-01-16T09:00:00Z',
              approvalTime: '2024-01-16T10:00:00Z',
            },
          ],
          total: 2,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useApproveApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRejectApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCompleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ApplyList } = await import('../ApplyList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ApplyList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('APPLY-20240115-001')).toBeInTheDocument();
      expect(screen.getByText('设备领用')).toBeInTheDocument();
      expect(screen.getByText('配件申领')).toBeInTheDocument();
      expect(screen.getByText('申请领用一台笔记本电脑')).toBeInTheDocument();
    });
  });

  it('should show status tags', async () => {
    const { useApplications, useCreateApplication, useApproveApplication, useRejectApplication, useCompleteApplication, useDeleteApplication } = await import('../../../hooks/useApplications');

    vi.mocked(useApplications).mockReturnValue({
      data: {
        data: {
          list: [
            { id: 1, applyNo: 'A001', applyType: 'device', assetId: 1, quantity: 1, status: 'pending', description: 'desc', approvalNote: '', createdAt: '2024-01-15T08:00:00Z', approvalTime: '' },
            { id: 2, applyNo: 'A002', applyType: 'device', assetId: 2, quantity: 1, status: 'approved', description: 'desc', approvalNote: '', createdAt: '2024-01-15T08:00:00Z', approvalTime: '' },
            { id: 3, applyNo: 'A003', applyType: 'repair', assetId: 3, quantity: 1, status: 'rejected', description: 'desc', approvalNote: '', createdAt: '2024-01-15T08:00:00Z', approvalTime: '' },
            { id: 4, applyNo: 'A004', applyType: 'accessory', assetId: 4, quantity: 1, status: 'completed', description: 'desc', approvalNote: '', createdAt: '2024-01-15T08:00:00Z', approvalTime: '' },
          ],
          total: 4,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useApproveApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRejectApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCompleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ApplyList } = await import('../ApplyList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ApplyList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('待审批')).toBeInTheDocument();
      expect(screen.getByText('已通过')).toBeInTheDocument();
      expect(screen.getByText('已拒绝')).toBeInTheDocument();
      expect(screen.getByText('已完成')).toBeInTheDocument();
    });
  });

  it('should show empty state', async () => {
    const { useApplications, useCreateApplication, useApproveApplication, useRejectApplication, useCompleteApplication, useDeleteApplication } = await import('../../../hooks/useApplications');

    vi.mocked(useApplications).mockReturnValue({
      data: {
        data: {
          list: [],
          total: 0,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useApproveApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRejectApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCompleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteApplication).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ApplyList } = await import('../ApplyList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ApplyList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('暂无数据')).toBeInTheDocument();
    });
  });
});
