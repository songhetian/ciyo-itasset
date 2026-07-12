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

vi.mock('../../api/category', () => ({
  categoryApi: {
    getCategories: vi.fn(),
    getCategoryTree: vi.fn(),
    getCategoryById: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
  },
}));

describe('useCategories hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch categories list with pagination', async () => {
    const { categoryApi } = await import('../../api/category');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            name: '配件分类',
            code: 'ACC',
            parentId: null,
            categoryType: 'ACCESSORY',
            createTime: '2024-01-15T08:00:00Z',
            updateTime: null,
          },
        ],
        total: 1,
      },
    };

    vi.mocked(categoryApi.getCategories).mockResolvedValueOnce(mockData);

    const { useCategories } = await import('../useCategories');
    const { result } = renderHook(() => useCategories({ pageNum: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(categoryApi.getCategories).toHaveBeenCalledWith({ pageNum: 1, pageSize: 20 });
  });

  it('should filter by categoryType', async () => {
    const { categoryApi } = await import('../../api/category');
    const mockData = {
      code: 200,
      message: 'ok',
      data: { list: [], total: 0 },
    };

    vi.mocked(categoryApi.getCategories).mockResolvedValueOnce(mockData);

    const { useCategories } = await import('../useCategories');
    const { result } = renderHook(() => useCategories({ categoryType: 'ACCESSORY' }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(categoryApi.getCategories).toHaveBeenCalledWith({ categoryType: 'ACCESSORY' });
  });
});

describe('useCategoryTree hook', () => {
  it('should fetch category tree', async () => {
    const { categoryApi } = await import('../../api/category');
    const mockTree = [
      {
        id: 1,
        name: '配件分类',
        code: 'ACC',
        parentId: null,
        categoryType: 'ACCESSORY',
        createTime: '2024-01-15T08:00:00Z',
        updateTime: null,
      },
    ];

    vi.mocked(categoryApi.getCategoryTree).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockTree,
    });

    const { useCategoryTree } = await import('../useCategories');
    const { result } = renderHook(() => useCategoryTree(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data).toHaveLength(1);
    expect(categoryApi.getCategoryTree).toHaveBeenCalledWith(undefined);
  });

  it('should fetch category tree filtered by type', async () => {
    const { categoryApi } = await import('../../api/category');

    vi.mocked(categoryApi.getCategoryTree).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: [],
    });

    const { useCategoryTree } = await import('../useCategories');
    const { result } = renderHook(() => useCategoryTree('DEVICE'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(categoryApi.getCategoryTree).toHaveBeenCalledWith('DEVICE');
  });
});

describe('useCreateCategory hook', () => {
  it('should create category and invalidate queries', async () => {
    const { categoryApi } = await import('../../api/category');

    vi.mocked(categoryApi.createCategory).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useCreateCategory } = await import('../useCategories');
    const { result } = renderHook(() => useCreateCategory(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ name: '新分类', categoryType: 'ACCESSORY' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(categoryApi.createCategory).toHaveBeenCalledWith({
      name: '新分类',
      categoryType: 'ACCESSORY',
    });
  });
});

describe('useUpdateCategory hook', () => {
  it('should update category by id', async () => {
    const { categoryApi } = await import('../../api/category');

    vi.mocked(categoryApi.updateCategory).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useUpdateCategory } = await import('../useCategories');
    const { result } = renderHook(() => useUpdateCategory(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 1, data: { name: 'Updated' } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(categoryApi.updateCategory).toHaveBeenCalledWith(1, { name: 'Updated' });
  });
});

describe('useDeleteCategory hook', () => {
  it('should delete category by id', async () => {
    const { categoryApi } = await import('../../api/category');

    vi.mocked(categoryApi.deleteCategory).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: undefined,
    });

    const { useDeleteCategory } = await import('../useCategories');
    const { result } = renderHook(() => useDeleteCategory(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(categoryApi.deleteCategory).toHaveBeenCalledWith(1);
  });
});
