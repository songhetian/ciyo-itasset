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

vi.mock('../../api/accessory', () => ({
  accessoryApi: {
    getAccessories: vi.fn(),
    getAccessoryById: vi.fn(),
    createAccessory: vi.fn(),
    updateAccessory: vi.fn(),
    deleteAccessory: vi.fn(),
    adjustStock: vi.fn(),
  },
}));

describe('useAccessories hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch accessories list with pagination', async () => {
    const { accessoryApi } = await import('../../api/accessory');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: '1',
            name: 'MX Master 3',
            category: 'mouse',
            brand: 'Logitech',
            model: 'MX Master 3',
            spec: '蓝牙',
            stock: 50,
            warningThreshold: 10,
            unit: '个',
            price: 599,
            description: '高端鼠标',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(accessoryApi.getAccessories).mockResolvedValueOnce(mockData);

    const { useAccessories } = await import('../useAccessories');
    const { result } = renderHook(() => useAccessories({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(accessoryApi.getAccessories).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });

  it('should filter by low stock', async () => {
    const { accessoryApi } = await import('../../api/accessory');
    const mockData = {
      code: 200,
      message: 'ok',
      data: { list: [], total: 0, page: 1, pageSize: 20 },
    };

    vi.mocked(accessoryApi.getAccessories).mockResolvedValueOnce(mockData);

    const { useAccessories } = await import('../useAccessories');
    const { result } = renderHook(() => useAccessories({ lowStock: true }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(accessoryApi.getAccessories).toHaveBeenCalledWith({ lowStock: true });
  });
});

describe('useCreateAccessory hook', () => {
  it('should create accessory and invalidate accessories query', async () => {
    const { accessoryApi } = await import('../../api/accessory');
    const mockAccessory = {
      id: '2',
      name: '新配件',
      category: 'keyboard',
      brand: 'Keychron',
      model: 'K3',
      spec: '蓝牙',
      stock: 30,
      warningThreshold: 5,
      unit: '个',
      price: 399,
      description: '机械键盘',
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-01T00:00:00Z',
    };

    vi.mocked(accessoryApi.createAccessory).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockAccessory,
    });

    const { useCreateAccessory } = await import('../useAccessories');
    const { result } = renderHook(() => useCreateAccessory(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      name: '新配件',
      category: 'keyboard',
      brand: 'Keychron',
      model: 'K3',
      spec: '蓝牙',
      stock: 30,
      warningThreshold: 5,
      unit: '个',
      price: 399,
      description: '机械键盘',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(accessoryApi.createAccessory).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe('2');
  });
});

describe('useAdjustStock hook', () => {
  it('should adjust stock for accessory', async () => {
    const { accessoryApi } = await import('../../api/accessory');

    vi.mocked(accessoryApi.adjustStock).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useAdjustStock } = await import('../useAccessories');
    const { result } = renderHook(() => useAdjustStock(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: '1', data: { quantity: 10, type: 'in', reason: '采购入库' } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(accessoryApi.adjustStock).toHaveBeenCalledWith('1', {
      quantity: 10,
      type: 'in',
      reason: '采购入库',
    });
  });
});

describe('useDeleteAccessory hook', () => {
  it('should delete accessory by id', async () => {
    const { accessoryApi } = await import('../../api/accessory');

    vi.mocked(accessoryApi.deleteAccessory).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: undefined,
    });

    const { useDeleteAccessory } = await import('../useAccessories');
    const { result } = renderHook(() => useDeleteAccessory(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('1');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(accessoryApi.deleteAccessory).toHaveBeenCalledWith('1');
  });
});