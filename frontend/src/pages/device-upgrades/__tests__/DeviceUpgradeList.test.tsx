import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

const mockSetParams = vi.fn();
const mockSearchParamsState = {
  deviceId: '',
  operationType: '',
  pageNum: 1,
  pageSize: 20,
};

vi.mock('../../../hooks/useDeviceUpgrades', () => ({
  useDeviceUpgrades: vi.fn(),
  useCreateDeviceUpgrade: vi.fn(),
  useDeleteDeviceUpgrade: vi.fn(),
}));

vi.mock('../../../hooks/useSearchParams', () => ({
  useSearchParams: vi.fn(() => [mockSearchParamsState, mockSetParams]),
}));

describe('DeviceUpgradeList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsState.deviceId = '';
    mockSearchParamsState.operationType = '';
    mockSearchParamsState.pageNum = 1;
    mockSearchParamsState.pageSize = 20;
  });

  it('should render page title', async () => {
    const { useDeviceUpgrades, useCreateDeviceUpgrade, useDeleteDeviceUpgrade } = await import('../../../hooks/useDeviceUpgrades');
    vi.mocked(useDeviceUpgrades).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { DeviceUpgradeList } = await import('../DeviceUpgradeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceUpgradeList)
      )
    );

    expect(screen.getByText('设备升级')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useDeviceUpgrades, useCreateDeviceUpgrade, useDeleteDeviceUpgrade } = await import('../../../hooks/useDeviceUpgrades');
    vi.mocked(useDeviceUpgrades).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { DeviceUpgradeList } = await import('../DeviceUpgradeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceUpgradeList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render table with data', async () => {
    const { useDeviceUpgrades, useCreateDeviceUpgrade, useDeleteDeviceUpgrade } = await import('../../../hooks/useDeviceUpgrades');

    vi.mocked(useDeviceUpgrades).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              deviceId: 10,
              operationType: 'ADD',
              accessoryId: 100,
              originalAccessoryId: null,
              quantity: 2,
              note: '增加内存',
              createdAt: '2024-01-15T08:00:00Z',
            },
            {
              id: 2,
              deviceId: 10,
              operationType: 'REPLACE',
              accessoryId: 101,
              originalAccessoryId: 99,
              quantity: 1,
              note: '替换硬盘',
              createdAt: '2024-01-16T09:00:00Z',
            },
          ],
          total: 2,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { DeviceUpgradeList } = await import('../DeviceUpgradeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceUpgradeList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('增加内存')).toBeInTheDocument();
      expect(screen.getByText('替换硬盘')).toBeInTheDocument();
    });
  });

  it('should show operation type tags', async () => {
    const { useDeviceUpgrades, useCreateDeviceUpgrade, useDeleteDeviceUpgrade } = await import('../../../hooks/useDeviceUpgrades');

    vi.mocked(useDeviceUpgrades).mockReturnValue({
      data: {
        data: {
          list: [
            { id: 1, deviceId: 1, operationType: 'ADD', accessoryId: 1, originalAccessoryId: null, quantity: 1, note: '', createdAt: '2024-01-15T08:00:00Z' },
            { id: 2, deviceId: 2, operationType: 'REPLACE', accessoryId: 2, originalAccessoryId: 1, quantity: 1, note: '', createdAt: '2024-01-16T08:00:00Z' },
            { id: 3, deviceId: 3, operationType: 'REMOVE', accessoryId: 3, originalAccessoryId: null, quantity: 1, note: '', createdAt: '2024-01-17T08:00:00Z' },
          ],
          total: 3,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { DeviceUpgradeList } = await import('../DeviceUpgradeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceUpgradeList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('增加')).toBeInTheDocument();
      expect(screen.getByText('替换')).toBeInTheDocument();
      expect(screen.getByText('移除')).toBeInTheDocument();
    });
  });

  it('should show empty state', async () => {
    const { useDeviceUpgrades, useCreateDeviceUpgrade, useDeleteDeviceUpgrade } = await import('../../../hooks/useDeviceUpgrades');

    vi.mocked(useDeviceUpgrades).mockReturnValue({
      data: {
        data: {
          list: [],
          total: 0,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteDeviceUpgrade).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { DeviceUpgradeList } = await import('../DeviceUpgradeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceUpgradeList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('暂无数据')).toBeInTheDocument();
    });
  });
});
