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

vi.mock('../../api/stocktake', () => ({
  stocktakeApi: {
    getStocktakes: vi.fn(),
    getStocktakeById: vi.fn(),
    createStocktake: vi.fn(),
    updateStocktake: vi.fn(),
    scanDevice: vi.fn(),
    closeStocktake: vi.fn(),
  },
}));

describe('useStocktakes hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch stocktakes list with pagination', async () => {
    const { stocktakeApi } = await import('../../api/stocktake');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            department: '技术部',
            status: 'in_progress',
            totalCount: 50,
            scannedCount: 10,
            abnormalCount: 2,
            operator: '张三',
            createdAt: '2024-03-01T00:00:00Z',
            updatedAt: '2024-03-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(stocktakeApi.getStocktakes).mockResolvedValueOnce(mockData);

    const { useStocktakes } = await import('../useStocktakes');
    const { result } = renderHook(() => useStocktakes({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(stocktakeApi.getStocktakes).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});

describe('useCreateStocktake hook', () => {
  it('should create stocktake and invalidate query', async () => {
    const { stocktakeApi } = await import('../../api/stocktake');
    const mockStocktake = {
      id: 2,
      department: '财务部',
      status: 'pending',
      totalCount: 0,
      scannedCount: 0,
      abnormalCount: 0,
      operator: '李四',
      createdAt: '2024-04-01T00:00:00Z',
      updatedAt: '2024-04-01T00:00:00Z',
    };

    vi.mocked(stocktakeApi.createStocktake).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockStocktake,
    });

    const { useCreateStocktake } = await import('../useStocktakes');
    const { result } = renderHook(() => useCreateStocktake(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      department: '财务部',
      operator: '李四',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(stocktakeApi.createStocktake).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe(2);
  });
});

describe('useScanDevice hook', () => {
  it('should scan device for stocktake', async () => {
    const { stocktakeApi } = await import('../../api/stocktake');

    vi.mocked(stocktakeApi.scanDevice).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: { deviceNo: 'IT-001', status: 'normal' },
    });

    const { useScanDevice } = await import('../useStocktakes');
    const { result } = renderHook(() => useScanDevice(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 1, deviceNo: 'IT-001' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(stocktakeApi.scanDevice).toHaveBeenCalledWith(1, 'IT-001');
  });
});
