import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useDevices', () => ({
  useDevices: vi.fn(),
  useDeleteDevice: vi.fn(),
  useScrapDevice: vi.fn(),
}));

describe('DeviceList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState({}, '', '/devices');
  });

  it('should render page title', async () => {
    const { useDevices } = await import('../../../hooks/useDevices');
    vi.mocked(useDevices).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    expect(screen.getByText('设备管理')).toBeInTheDocument();
    expect(screen.getByText('设备管理').tagName).toBe('H1');
  });

  it('should display loading state', async () => {
    const { useDevices } = await import('../../../hooks/useDevices');
    vi.mocked(useDevices).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render device table with data', async () => {
    const { useDevices } = await import('../../../hooks/useDevices');
    const { useDeleteDevice } = await import('../../../hooks/useDevices');

    vi.mocked(useDevices).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              name: 'MacBook Pro',
              deviceNo: 'IT-001',
              categoryId: 1,
              categoryName: '笔记本',
              brandId: 1,
              brandName: 'Apple',
              modelId: 1,
              modelName: 'M3',
              serialNumber: 'SN1',
              assetStatus: 'using',
              deptId: 1,
              deptName: '技术部',
              assignedTo: 1,
              assignedToName: '张三',
              purchaseDate: '2024-01-01',
              price: 19999,
              location: 'A301',
              description: '',
              createTime: '2024-01-01T00:00:00Z',
              updateTime: '2024-01-01T00:00:00Z',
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

    vi.mocked(useDeleteDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { useScrapDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useScrapDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('MacBook Pro')).toBeInTheDocument();
      expect(screen.getByText('IT-001')).toBeInTheDocument();
      expect(screen.getByText('技术部')).toBeInTheDocument();
      expect(screen.getByText('张三')).toBeInTheDocument();
    });
  });

  it('should handle search input', async () => {
    const { useDevices } = await import('../../../hooks/useDevices');
    vi.mocked(useDevices).mockReturnValue({
      data: { data: { list: [], total: 0, page: 1, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);

    const { useDeleteDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useDeleteDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { useScrapDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useScrapDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    const searchInput = screen.getByPlaceholderText('搜索设备名称/资产编号');
    fireEvent.change(searchInput, { target: { value: 'MacBook' } });
    // Arco Design Input.Search uses icon button, press Enter to search
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    expect(searchInput).toHaveValue('MacBook');
  });

  it('should show initial empty state when no data and no search', async () => {
    const { useDevices } = await import('../../../hooks/useDevices');
    vi.mocked(useDevices).mockReturnValue({
      data: { data: { list: [], total: 0, page: 1, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);

    const { useDeleteDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useDeleteDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { useScrapDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useScrapDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('暂无数据')).toBeInTheDocument();
      expect(screen.getByText('新增设备')).toBeInTheDocument();
    });
  });

  it('should show search empty state when no results with keyword', async () => {
    window.history.pushState({}, '', '/devices?keyword=MacBook');

    const { useDevices } = await import('../../../hooks/useDevices');
    vi.mocked(useDevices).mockReturnValue({
      data: { data: { list: [], total: 0, page: 1, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);

    const { useDeleteDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useDeleteDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { useScrapDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useScrapDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('没有找到匹配的结果')).toBeInTheDocument();
      expect(screen.getByText('重置筛选')).toBeInTheDocument();
    });
  });

  it('should sync search keyword to URL', async () => {
    const { useDevices } = await import('../../../hooks/useDevices');
    vi.mocked(useDevices).mockReturnValue({
      data: { data: { list: [], total: 0, page: 1, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);

    const { useDeleteDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useDeleteDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { useScrapDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useScrapDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    const searchInput = screen.getByPlaceholderText('搜索设备名称/资产编号');
    fireEvent.change(searchInput, { target: { value: 'MacBook' } });
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    await waitFor(() => {
      expect(window.location.search).toContain('keyword=MacBook');
    });
  });

  it('should read initial state from URL params', async () => {
    window.history.pushState({}, '', '/devices?keyword=ThinkPad&pageNum=2');

    const { useDevices } = await import('../../../hooks/useDevices');
    vi.mocked(useDevices).mockReturnValue({
      data: { data: { list: [], total: 0, page: 2, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);

    const { useDeleteDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useDeleteDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { useScrapDevice } = await import('../../../hooks/useDevices');
    vi.mocked(useScrapDevice).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { DeviceList } = await import('../DeviceList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(DeviceList)
      )
    );

    const searchInput = screen.getByPlaceholderText('搜索设备名称/资产编号');
    expect(searchInput).toHaveValue('ThinkPad');
  });
});
