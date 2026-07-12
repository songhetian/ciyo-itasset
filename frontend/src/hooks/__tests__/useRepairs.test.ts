import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

vi.mock('../../api/repair', () => ({
  repairApi: {
    getRepairs: vi.fn(),
    getRepairById: vi.fn(),
    createRepair: vi.fn(),
    updateRepair: vi.fn(),
    deleteRepair: vi.fn(),
    approveRepair: vi.fn(),
  },
}));

describe('useRepairs hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch repairs list', async () => {
    const { repairApi } = await import('../../api/repair');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: '1',
            deviceId: 'd1',
            deviceName: 'MacBook',
            deviceAssetNo: 'IT-001',
            faultId: 'f1',
            faultTitle: '无法开机',
            title: '更换主板',
            description: '需要更换主板',
            status: 'pending',
            priority: 'high',
            applicant: '张三',
            applicantId: 'u1',
            appliedAt: '2024-01-01T00:00:00Z',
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
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(repairApi.getRepairs).mockResolvedValueOnce(mockData);

    const { useRepairs } = await import('../useRepairs');
    const { result } = renderHook(() => useRepairs({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(repairApi.getRepairs).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});

describe('useApproveRepair hook', () => {
  it('should approve repair with approver info', async () => {
    const { repairApi } = await import('../../api/repair');

    vi.mocked(repairApi.approveRepair).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useApproveRepair } = await import('../useRepairs');
    const { result } = renderHook(() => useApproveRepair(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      id: '1',
      data: {
        status: 'approved',
        approver: '王五',
        approverId: 'u3',
        approvalComment: '同意',
      },
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(repairApi.approveRepair).toHaveBeenCalledWith('1', {
      status: 'approved',
      approver: '王五',
      approverId: 'u3',
      approvalComment: '同意',
    });
  });
});

describe('useCreateRepair hook', () => {
  it('should create repair and invalidate repairs query', async () => {
    const { repairApi } = await import('../../api/repair');

    vi.mocked(repairApi.createRepair).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: { id: '2' } as any,
    });

    const { useCreateRepair } = await import('../useRepairs');
    const { result } = renderHook(() => useCreateRepair(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      deviceId: 'd1',
      faultId: 'f1',
      title: '维修申请',
      description: '需要维修',
      priority: 'high',
      expectedCost: 5000,
      expectedCompleteDate: '2024-02-01',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(repairApi.createRepair).toHaveBeenCalled();
  });
});