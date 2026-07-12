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

vi.mock('../../api/model', () => ({
  modelApi: {
    getModels: vi.fn(),
    getModelById: vi.fn(),
    createModel: vi.fn(),
    updateModel: vi.fn(),
    deleteModel: vi.fn(),
  },
}));

describe('useModels hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch models list with pagination', async () => {
    const { modelApi } = await import('../../api/model');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            name: 'MacBook Pro M3',
            brand: 'Apple',
            category: '笔记本',
            specs: 'M3/16GB/512GB',
            accessories: [],
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(modelApi.getModels).mockResolvedValueOnce(mockData);

    const { useModels } = await import('../useModels');
    const { result } = renderHook(() => useModels({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(modelApi.getModels).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});

describe('useCreateModel hook', () => {
  it('should create model and invalidate query', async () => {
    const { modelApi } = await import('../../api/model');
    const mockModel = {
      id: 2,
      name: 'Dell OptiPlex 7090',
      brand: 'Dell',
      category: '台式机',
      specs: 'i7/16GB/512GB',
      accessories: [],
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-01T00:00:00Z',
    };

    vi.mocked(modelApi.createModel).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockModel,
    });

    const { useCreateModel } = await import('../useModels');
    const { result } = renderHook(() => useCreateModel(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      name: 'Dell OptiPlex 7090',
      brand: 'Dell',
      category: '台式机',
      specs: 'i7/16GB/512GB',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(modelApi.createModel).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe(2);
  });
});

describe('useUpdateModel hook', () => {
  it('should update model by id', async () => {
    const { modelApi } = await import('../../api/model');

    vi.mocked(modelApi.updateModel).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useUpdateModel } = await import('../useModels');
    const { result } = renderHook(() => useUpdateModel(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 1, data: { name: 'Updated Model' } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(modelApi.updateModel).toHaveBeenCalledWith(1, { name: 'Updated Model' });
  });
});

describe('useDeleteModel hook', () => {
  it('should delete model by id', async () => {
    const { modelApi } = await import('../../api/model');

    vi.mocked(modelApi.deleteModel).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: undefined,
    });

    const { useDeleteModel } = await import('../useModels');
    const { result } = renderHook(() => useDeleteModel(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(modelApi.deleteModel).toHaveBeenCalledWith(1);
  });
});
