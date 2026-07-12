import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

const mockSetParams = vi.fn();
const mockSearchParamsState = {
  status: '',
  pageNum: 1,
  pageSize: 20,
};

vi.mock('../../../hooks/useStocktakes', () => ({
  useStocktakes: vi.fn(),
  useCreateStocktake: vi.fn(),
  useScanDevice: vi.fn(),
  useCloseStocktake: vi.fn(),
  useStocktakeById: vi.fn(),
}));

vi.mock('../../../hooks/useSearchParams', () => ({
  useSearchParams: vi.fn(() => [mockSearchParamsState, mockSetParams]),
}));

describe('StocktakeList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsState.status = '';
    mockSearchParamsState.pageNum = 1;
    mockSearchParamsState.pageSize = 20;
  });

  it('should render page title', async () => {
    const { useStocktakes, useCreateStocktake, useScanDevice, useCloseStocktake, useStocktakeById } = await import('../../../hooks/useStocktakes');
    vi.mocked(useStocktakes).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useScanDevice).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCloseStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useStocktakeById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { StocktakeList } = await import('../StocktakeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(StocktakeList)
      )
    );

    expect(screen.getByText('盘点管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useStocktakes, useCreateStocktake, useScanDevice, useCloseStocktake, useStocktakeById } = await import('../../../hooks/useStocktakes');
    vi.mocked(useStocktakes).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useScanDevice).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCloseStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useStocktakeById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { StocktakeList } = await import('../StocktakeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(StocktakeList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render table with data', async () => {
    const { useStocktakes, useCreateStocktake, useScanDevice, useCloseStocktake, useStocktakeById } = await import('../../../hooks/useStocktakes');

    vi.mocked(useStocktakes).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              name: '2024年Q1资产盘点',
              deptName: '技术部',
              managerName: '张三',
              status: 'pending',
              startDate: '2024-01-20',
              endDate: '2024-01-25',
            },
            {
              id: 2,
              name: '2024年Q2资产盘点',
              deptName: '市场部',
              managerName: '李四',
              status: 'in_progress',
              startDate: '2024-04-10',
              endDate: '2024-04-15',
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

    vi.mocked(useCreateStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useScanDevice).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCloseStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useStocktakeById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { StocktakeList } = await import('../StocktakeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(StocktakeList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('2024年Q1资产盘点')).toBeInTheDocument();
      expect(screen.getByText('技术部')).toBeInTheDocument();
      expect(screen.getByText('张三')).toBeInTheDocument();
      expect(screen.getByText('2024年Q2资产盘点')).toBeInTheDocument();
      expect(screen.getByText('市场部')).toBeInTheDocument();
      expect(screen.getByText('李四')).toBeInTheDocument();
    });
  });

  it('should show status tags', async () => {
    const { useStocktakes, useCreateStocktake, useScanDevice, useCloseStocktake, useStocktakeById } = await import('../../../hooks/useStocktakes');

    vi.mocked(useStocktakes).mockReturnValue({
      data: {
        data: {
          list: [
            { id: 1, name: '盘点1', deptName: '部门A', managerName: '负责人A', status: 'pending', startDate: '2024-01-20', endDate: '2024-01-25' },
            { id: 2, name: '盘点2', deptName: '部门B', managerName: '负责人B', status: 'in_progress', startDate: '2024-04-10', endDate: '2024-04-15' },
            { id: 3, name: '盘点3', deptName: '部门C', managerName: '负责人C', status: 'completed', startDate: '2024-02-01', endDate: '2024-02-05' },
            { id: 4, name: '盘点4', deptName: '部门D', managerName: '负责人D', status: 'closed', startDate: '2024-03-01', endDate: '2024-03-05' },
          ],
          total: 4,
          page: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useCreateStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useScanDevice).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCloseStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useStocktakeById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { StocktakeList } = await import('../StocktakeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(StocktakeList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('待开始')).toBeInTheDocument();
      expect(screen.getByText('进行中')).toBeInTheDocument();
      expect(screen.getByText('已完成')).toBeInTheDocument();
      expect(screen.getByText('已关闭')).toBeInTheDocument();
    });
  });

  it('should show empty state', async () => {
    const { useStocktakes, useCreateStocktake, useScanDevice, useCloseStocktake, useStocktakeById } = await import('../../../hooks/useStocktakes');

    vi.mocked(useStocktakes).mockReturnValue({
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

    vi.mocked(useCreateStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useScanDevice).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCloseStocktake).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useStocktakeById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { StocktakeList } = await import('../StocktakeList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(StocktakeList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('暂无数据')).toBeInTheDocument();
    });
  });
});
