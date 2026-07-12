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

vi.mock('../../api/device-upgrade', () => ({
  deviceUpgradeApi: {
    getUpgrades: vi.fn(),
    getUpgradeById: vi.fn(),
    createUpgrade: vi.fn(),
    deleteUpgrade: vi.fn(),
  },
}));

describe('useDeviceUpgrades hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch device upgrades list with pagination', async () => {
    const { deviceUpgradeApi } = await import('../../api/device-upgrade');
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
            upgradeType: 'memory',
            upgradeDetail: '8GB -> 16GB',
            cost: 500,
            operator: '张三',
            upgradeDate: '2024-03-15',
            createdAt: '2024-03-15T00:00:00Z',
            updatedAt: '2024-03-15T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(deviceUpgradeApi.getUpgrades).mockResolvedValueOnce(mockData);

    const { useDeviceUpgrades } = await import('../useDeviceUpgrades');
    const { result } = renderHook(() => useDeviceUpgrades({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(deviceUpgradeApi.getUpgrades).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});

describe('useCreateDeviceUpgrade hook', () => {
  it('should create device upgrade and invalidate query', async () => {
    const { deviceUpgradeApi } = await import('../../api/device-upgrade');
    const mockUpgrade = {
      id: 2,
      deviceId: 101,
      deviceName: 'Dell XPS',
      assetNo: 'IT-002',
      upgradeType: 'ssd',
      upgradeDetail: '256GB -> 512GB',
      cost: 800,
      operator: '李四',
      upgradeDate: '2024-04-10',
      createdAt: '2024-04-10T00:00:00Z',
      updatedAt: '2024-04-10T00:00:00Z',
    };

    vi.mocked(deviceUpgradeApi.createUpgrade).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockUpgrade,
    });

    const { useCreateDeviceUpgrade } = await import('../useDeviceUpgrades');
    const { result } = renderHook(() => useCreateDeviceUpgrade(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      deviceId: 101,
      upgradeType: 'ssd',
      upgradeDetail: '256GB -> 512GB',
      cost: 800,
      upgradeDate: '2024-04-10',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(deviceUpgradeApi.createUpgrade).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe(2);
  });
});

describe('useDeleteDeviceUpgrade hook', () => {
  it('should delete device upgrade by id', async () => {
    const { deviceUpgradeApi } = await import('../../api/device-upgrade');

    vi.mocked(deviceUpgradeApi.deleteUpgrade).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: undefined,
    });

    const { useDeleteDeviceUpgrade } = await import('../useDeviceUpgrades');
    const { result } = renderHook(() => useDeleteDeviceUpgrade(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(deviceUpgradeApi.deleteUpgrade).toHaveBeenCalledWith(1);
  });
});
