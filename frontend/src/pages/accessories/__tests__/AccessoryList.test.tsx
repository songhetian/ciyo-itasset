import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useAccessories', () => ({
  useAccessories: vi.fn(),
  useDeleteAccessory: vi.fn(),
}));

describe('AccessoryList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useAccessories } = await import('../../../hooks/useAccessories');
    vi.mocked(useAccessories).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { AccessoryList } = await import('../AccessoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryList)
      )
    );

    expect(screen.getByText('配件管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useAccessories } = await import('../../../hooks/useAccessories');
    vi.mocked(useAccessories).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { AccessoryList } = await import('../AccessoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render accessory table with data', async () => {
    const { useAccessories } = await import('../../../hooks/useAccessories');
    const { useDeleteAccessory } = await import('../../../hooks/useAccessories');

    vi.mocked(useAccessories).mockReturnValue({
      data: {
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
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteAccessory).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { AccessoryList } = await import('../AccessoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryList)
      )
    );

    await waitFor(() => {
      expect(screen.getAllByText('MX Master 3').length).toBeGreaterThan(0);
      expect(screen.getByText('Logitech')).toBeInTheDocument();
      expect(screen.getByText('50 个')).toBeInTheDocument();
    });
  });

  it('should show low stock warning', async () => {
    const { useAccessories } = await import('../../../hooks/useAccessories');
    const { useDeleteAccessory } = await import('../../../hooks/useAccessories');

    vi.mocked(useAccessories).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: '1',
              name: 'Low Stock Item',
              category: 'mouse',
              brand: 'Test',
              model: 'Test',
              spec: '',
              stock: 3,
              warningThreshold: 10,
              unit: '个',
              price: 100,
              description: '',
              createdAt: '2024-01-01T00:00:00Z',
              updatedAt: '2024-01-01T00:00:00Z',
            },
          ],
          total: 1,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteAccessory).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { AccessoryList } = await import('../AccessoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('库存预警')).toBeInTheDocument();
    });
  });

  it('should handle low stock filter', async () => {
    const { useAccessories } = await import('../../../hooks/useAccessories');
    vi.mocked(useAccessories).mockReturnValue({
      data: { data: { list: [], total: 0, page: 1, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);

    const { useDeleteAccessory } = await import('../../../hooks/useAccessories');
    vi.mocked(useDeleteAccessory).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { AccessoryList } = await import('../AccessoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryList)
      )
    );

    const lowStockCheckbox = screen.getByLabelText('仅显示库存预警');
    fireEvent.click(lowStockCheckbox);

    expect(lowStockCheckbox).toBeChecked();
  });
});