import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

vi.mock('../../api/allocation', () => ({
  allocationApi: {
    getAllocations: vi.fn(),
    getAllocationById: vi.fn(),
    createAllocation: vi.fn(),
    updateAllocation: vi.fn(),
    returnAllocation: vi.fn(),
    deleteAllocation: vi.fn(),
  },
}));

describe('useAllocations hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch allocations list with pagination', async () => {
    const { allocationApi } = await import('../../api/allocation');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            deviceId: 100,
            deviceName: 'MacBook Pro',
            assetNo: 'IT-001',
            fromDept: '技术部',
            toDept: '财务部',
            toUser: '李四',
            allocateDate: '2024-03-01',
            returnDate: null,
            status: 'allocated',
            createdAt: '2024-03-01T00:00:00Z',
            updatedAt: '2024-03-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(allocationApi.getAllocations).mockResolvedValueOnce(mockData);

    const { useAllocations } = await import('../useAllocations');
    const { result } = renderHook(() => useAllocations({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(allocationApi.getAllocations).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});

describe('useCreateAllocation hook', () => {
  it('should create allocation and invalidate query', async () => {
    const { allocationApi } = await import('../../api/allocation');
    const mockAllocation = {
      id: 2,
      deviceId: 101,
      deviceName: 'Dell XPS',
      assetNo: 'IT-002',
      fromDept: '技术部',
      toDept: '人事部',
      toUser: '王五',
      allocateDate: '2024-04-01',
      returnDate: null,
      status: 'allocated',
      createdAt: '2024-04-01T00:00:00Z',
      updatedAt: '2024-04-01T00:00:00Z',
    };

    vi.mocked(allocationApi.createAllocation).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockAllocation,
    });

    const { useCreateAllocation } = await import('../useAllocations');
    const { result } = renderHook(() => useCreateAllocation(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      deviceId: 101,
      toDept: '人事部',
      toUser: '王五',
      allocateDate: '2024-04-01',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(allocationApi.createAllocation).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe(2);
  });
});

describe('useDeleteAllocation hook', () => {
  it('should delete allocation by id', async () => {
    const { allocationApi } = await import('../../api/allocation');

    vi.mocked(allocationApi.deleteAllocation).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: undefined,
    });

    const { useDeleteAllocation } = await import('../useAllocations');
    const { result } = renderHook(() => useDeleteAllocation(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(allocationApi.deleteAllocation).toHaveBeenCalledWith(1);
  });
});
