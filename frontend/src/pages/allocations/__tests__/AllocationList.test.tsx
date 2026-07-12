import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

const mockSetParams = vi.fn();
const mockSearchParamsState = {
  assetType: '',
  status: '',
  pageNum: 1,
  pageSize: 20,
};

vi.mock('../../../hooks/useAllocations', () => ({
  useAllocations: vi.fn(),
  useCreateAllocation: vi.fn(),
  useReturnAllocation: vi.fn(),
  useDeleteAllocation: vi.fn(),
}));

vi.mock('../../../hooks/useSearchParams', () => ({
  useSearchParams: vi.fn(() => [mockSearchParamsState, mockSetParams]),
}));

describe('AllocationList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsState.assetType = '';
    mockSearchParamsState.status = '';
    mockSearchParamsState.pageNum = 1;
    mockSearchParamsState.pageSize = 20;
  });

  it('should render page title', async () => {
    const { useAllocations, useCreateAllocation, useReturnAllocation, useDeleteAllocation } = await import('../../../hooks/useAllocations');
    vi.mocked(useAllocations).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useReturnAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AllocationList } = await import('../AllocationList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AllocationList)
      )
    );

    expect(screen.getByText('分配管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useAllocations, useCreateAllocation, useReturnAllocation, useDeleteAllocation } = await import('../../../hooks/useAllocations');
    vi.mocked(useAllocations).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useReturnAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AllocationList } = await import('../AllocationList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AllocationList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render table with data', async () => {
    const { useAllocations, useCreateAllocation, useReturnAllocation, useDeleteAllocation } = await import('../../../hooks/useAllocations');

    vi.mocked(useAllocations).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              assetType: 'device',
              assetId: 'a1',
              ownerType: 'user',
              ownerId: 100,
              quantity: 1,
              status: 'active',
              allocationDate: '2024-01-15',
              expectedReturnDate: '2024-06-15',
              note: '测试分配',
            },
            {
              id: 2,
              assetType: 'accessory',
              assetId: 'a2',
              ownerType: 'location',
              ownerId: null,
              quantity: 5,
              status: 'reserved',
              allocationDate: '2024-02-01',
              expectedReturnDate: null,
              note: '',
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

    vi.mocked(useCreateAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useReturnAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AllocationList } = await import('../AllocationList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AllocationList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('设备')).toBeInTheDocument();
      expect(screen.getByText('配件')).toBeInTheDocument();
      expect(screen.getByText('用户')).toBeInTheDocument();
      expect(screen.getByText('位置')).toBeInTheDocument();
      expect(screen.getByText('测试分配')).toBeInTheDocument();
    });
  });

  it('should show status tags', async () => {
    const { useAllocations, useCreateAllocation, useReturnAllocation, useDeleteAllocation } = await import('../../../hooks/useAllocations');

    vi.mocked(useAllocations).mockReturnValue({
      data: {
        data: {
          list: [
            { id: 1, assetType: 'device', assetId: 'a1', ownerType: 'user', ownerId: 1, quantity: 1, status: 'reserved', allocationDate: '2024-01-15', expectedReturnDate: null, note: '' },
            { id: 2, assetType: 'device', assetId: 'a2', ownerType: 'user', ownerId: 2, quantity: 1, status: 'active', allocationDate: '2024-01-15', expectedReturnDate: null, note: '' },
            { id: 3, assetType: 'accessory', assetId: 'a3', ownerType: 'user', ownerId: 3, quantity: 1, status: 'returned', allocationDate: '2024-01-15', expectedReturnDate: null, note: '' },
          ],
          total: 3,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useReturnAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AllocationList } = await import('../AllocationList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AllocationList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('预留')).toBeInTheDocument();
      expect(screen.getByText('使用中')).toBeInTheDocument();
      expect(screen.getByText('已归还')).toBeInTheDocument();
    });
  });

  it('should show empty state', async () => {
    const { useAllocations, useCreateAllocation, useReturnAllocation, useDeleteAllocation } = await import('../../../hooks/useAllocations');

    vi.mocked(useAllocations).mockReturnValue({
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

    vi.mocked(useCreateAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useReturnAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteAllocation).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AllocationList } = await import('../AllocationList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AllocationList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('暂无数据')).toBeInTheDocument();
    });
  });
});
