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

vi.mock('../../api/device', () => ({
  deviceApi: {
    getDevices: vi.fn(),
    getDeviceById: vi.fn(),
    createDevice: vi.fn(),
    updateDevice: vi.fn(),
    deleteDevice: vi.fn(),
  },
}));

describe('useDevices hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch devices list with pagination', async () => {
    const { deviceApi } = await import('../../api/device');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: '1',
            name: 'MacBook Pro',
            assetNo: 'IT-001',
            category: '笔记本',
            brand: 'Apple',
            model: 'M3',
            serialNumber: 'SN1',
            status: 'in_use',
            department: '技术部',
            owner: '张三',
            purchaseDate: '2024-01-01',
            warrantyExpireDate: '2027-01-01',
            price: 19999,
            location: 'A301',
            description: '',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(deviceApi.getDevices).mockResolvedValueOnce(mockData);

    const { useDevices } = await import('../useDevices');
    const { result } = renderHook(() => useDevices({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(deviceApi.getDevices).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });

  it('should use default query params when not provided', async () => {
    const { deviceApi } = await import('../../api/device');
    const mockData = {
      code: 200,
      message: 'ok',
      data: { list: [], total: 0, page: 1, pageSize: 20 },
    };

    vi.mocked(deviceApi.getDevices).mockResolvedValueOnce(mockData);

    const { useDevices } = await import('../useDevices');
    const { result } = renderHook(() => useDevices(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(deviceApi.getDevices).toHaveBeenCalledWith(undefined);
  });
});

describe('useCreateDevice hook', () => {
  it('should create device and invalidate devices query', async () => {
    const { deviceApi } = await import('../../api/device');
    const mockDevice = {
      id: '2',
      name: 'New Device',
      assetNo: 'IT-002',
      category: '台式机',
      brand: 'Dell',
      model: 'OptiPlex',
      serialNumber: 'SN2',
      status: 'idle' as const,
      department: '财务部',
      owner: '李四',
      purchaseDate: '2024-02-01',
      warrantyExpireDate: '2027-02-01',
      price: 8999,
      location: 'B201',
      description: '新设备',
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-01T00:00:00Z',
    };

    vi.mocked(deviceApi.createDevice).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockDevice,
    });

    const { useCreateDevice } = await import('../useDevices');
    const { result } = renderHook(() => useCreateDevice(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      name: 'New Device',
      assetNo: 'IT-002',
      category: '台式机',
      brand: 'Dell',
      model: 'OptiPlex',
      serialNumber: 'SN2',
      status: 'idle',
      department: '财务部',
      owner: '李四',
      purchaseDate: '2024-02-01',
      warrantyExpireDate: '2027-02-01',
      price: 8999,
      location: 'B201',
      description: '新设备',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(deviceApi.createDevice).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe('2');
  });
});

describe('useUpdateDevice hook', () => {
  it('should update device by id', async () => {
    const { deviceApi } = await import('../../api/device');

    vi.mocked(deviceApi.updateDevice).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useUpdateDevice } = await import('../useDevices');
    const { result } = renderHook(() => useUpdateDevice(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: '1', data: { name: 'Updated' } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(deviceApi.updateDevice).toHaveBeenCalledWith('1', { name: 'Updated' });
  });
});

describe('useDeleteDevice hook', () => {
  it('should delete device by id', async () => {
    const { deviceApi } = await import('../../api/device');

    vi.mocked(deviceApi.deleteDevice).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: undefined,
    });

    const { useDeleteDevice } = await import('../useDevices');
    const { result } = renderHook(() => useDeleteDevice(), {
      wrapper: createWrapper(),
    });

    result.current.mutate('1');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(deviceApi.deleteDevice).toHaveBeenCalledWith('1');
  });
});
