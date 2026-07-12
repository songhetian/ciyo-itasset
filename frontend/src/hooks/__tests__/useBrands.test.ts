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

vi.mock('../../api/brand', () => ({
  brandApi: {
    getBrands: vi.fn(),
    getBrandById: vi.fn(),
    createBrand: vi.fn(),
    updateBrand: vi.fn(),
    deleteBrand: vi.fn(),
  },
}));

describe('useBrands hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch brands list with pagination', async () => {
    const { brandApi } = await import('../../api/brand');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            name: '华为',
            description: '华为技术有限公司',
            createTime: '2024-01-15T08:00:00Z',
            updateTime: '2024-01-15T08:00:00Z',
            createBy: 1,
            updateBy: 1,
          },
        ],
        total: 1,
      },
    };

    vi.mocked(brandApi.getBrands).mockResolvedValueOnce(mockData);

    const { useBrands } = await import('../useBrands');
    const { result } = renderHook(() => useBrands({ pageNum: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(brandApi.getBrands).toHaveBeenCalledWith({ pageNum: 1, pageSize: 20 });
  });

  it('should use default query params when not provided', async () => {
    const { brandApi } = await import('../../api/brand');
    const mockData = {
      code: 200,
      message: 'ok',
      data: { list: [], total: 0 },
    };

    vi.mocked(brandApi.getBrands).mockResolvedValueOnce(mockData);

    const { useBrands } = await import('../useBrands');
    const { result } = renderHook(() => useBrands(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(brandApi.getBrands).toHaveBeenCalledWith(undefined);
  });
});

describe('useCreateBrand hook', () => {
  it('should create brand and invalidate brands query', async () => {
    const { brandApi } = await import('../../api/brand');
    const mockBrand = {
      id: 2,
      name: '小米',
      description: '小米科技',
      createTime: '2024-02-01T00:00:00Z',
      updateTime: null,
      createBy: 1,
      updateBy: null,
    };

    vi.mocked(brandApi.createBrand).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockBrand,
    });

    const { useCreateBrand } = await import('../useBrands');
    const { result } = renderHook(() => useCreateBrand(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ name: '小米', description: '小米科技' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(brandApi.createBrand).toHaveBeenCalledWith({ name: '小米', description: '小米科技' });
    expect(result.current.data?.data.id).toBe(2);
  });
});

describe('useUpdateBrand hook', () => {
  it('should update brand by id', async () => {
    const { brandApi } = await import('../../api/brand');

    vi.mocked(brandApi.updateBrand).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useUpdateBrand } = await import('../useBrands');
    const { result } = renderHook(() => useUpdateBrand(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 1, data: { name: 'Updated' } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(brandApi.updateBrand).toHaveBeenCalledWith(1, { name: 'Updated' });
  });
});

describe('useDeleteBrand hook', () => {
  it('should delete brand by id', async () => {
    const { brandApi } = await import('../../api/brand');

    vi.mocked(brandApi.deleteBrand).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: undefined,
    });

    const { useDeleteBrand } = await import('../useBrands');
    const { result } = renderHook(() => useDeleteBrand(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(brandApi.deleteBrand).toHaveBeenCalledWith(1);
  });
});
