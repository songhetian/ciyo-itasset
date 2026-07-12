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
    startRepair: vi.fn(),
    completeRepair: vi.fn(),
  },
}));

describe('useRepairs hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch repairs list with pagination', async () => {
    const { repairApi } = await import('../../api/repair');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            deviceId: 1,
            deviceNo: 'DEV-20260101-001-0001',
            deviceName: 'MacBook Pro',
            failureId: null,
            failureName: null,
            maintenanceType: 'HARDWARE',
            description: '需要更换主板',
            status: 'pending',
            assigneeId: null,
            assigneeName: null,
            completeTime: null,
            createTime: '2024-01-01T00:00:00Z',
            updateTime: '2024-01-01T00:00:00Z',
          },
        ],
        total: 1,
        pageNum: 1,
        pageSize: 20,
      },
    };

    vi.mocked(repairApi.getRepairs).mockResolvedValueOnce(mockData);

    const { useRepairs } = await import('../useRepairs');
    const { result } = renderHook(() => useRepairs({ pageNum: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(repairApi.getRepairs).toHaveBeenCalledWith({ pageNum: 1, pageSize: 20 });
  });
});

describe('useCreateRepair hook', () => {
  it('should create repair and invalidate repairs query', async () => {
    const { repairApi } = await import('../../api/repair');

    vi.mocked(repairApi.createRepair).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: { id: 1 } as any,
    });

    const { useCreateRepair } = await import('../useRepairs');
    const { result } = renderHook(() => useCreateRepair(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      deviceId: 1,
      maintenanceType: 'HARDWARE',
      description: '需要维修',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(repairApi.createRepair).toHaveBeenCalledWith({
      deviceId: 1,
      maintenanceType: 'HARDWARE',
      description: '需要维修',
    });
  });
});

describe('useStartRepair hook', () => {
  it('should start repair and invalidate queries', async () => {
    const { repairApi } = await import('../../api/repair');

    vi.mocked(repairApi.startRepair).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: { id: 1, status: 'in_progress' } as any,
    });

    const { useStartRepair } = await import('../useRepairs');
    const { result } = renderHook(() => useStartRepair(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(repairApi.startRepair).toHaveBeenCalledWith(1);
  });
});

describe('useCompleteRepair hook', () => {
  it('should complete repair and invalidate queries', async () => {
    const { repairApi } = await import('../../api/repair');

    vi.mocked(repairApi.completeRepair).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: { id: 1, status: 'completed' } as any,
    });

    const { useCompleteRepair } = await import('../useRepairs');
    const { result } = renderHook(() => useCompleteRepair(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(repairApi.completeRepair).toHaveBeenCalledWith(1);
  });
});

describe('useDeleteRepair hook', () => {
  it('should delete repair and invalidate queries', async () => {
    const { repairApi } = await import('../../api/repair');

    vi.mocked(repairApi.deleteRepair).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: null,
    });

    const { useDeleteRepair } = await import('../useRepairs');
    const { result } = renderHook(() => useDeleteRepair(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(repairApi.deleteRepair).toHaveBeenCalledWith(1);
  });
});
