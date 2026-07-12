import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

const mockUseDictTypes = vi.fn();
const mockUseDeleteDictType = vi.fn();
const mockUseCreateDictType = vi.fn();
const mockUseUpdateDictType = vi.fn();
const mockUseDictTypeById = vi.fn();

const mockUseDictDatas = vi.fn();
const mockUseDictDatasByType = vi.fn();
const mockUseDeleteDictData = vi.fn();
const mockUseCreateDictData = vi.fn();
const mockUseUpdateDictData = vi.fn();
const mockUseDictDataById = vi.fn();

vi.mock('../../../hooks/useDictTypes', () => ({
  useDictTypes: (...args: any[]) => mockUseDictTypes(...args),
  useDeleteDictType: (...args: any[]) => mockUseDeleteDictType(...args),
  useCreateDictType: (...args: any[]) => mockUseCreateDictType(...args),
  useUpdateDictType: (...args: any[]) => mockUseUpdateDictType(...args),
  useDictTypeById: (...args: any[]) => mockUseDictTypeById(...args),
}));

vi.mock('../../../hooks/useDictDatas', () => ({
  useDictDatas: (...args: any[]) => mockUseDictDatas(...args),
  useDictDatasByType: (...args: any[]) => mockUseDictDatasByType(...args),
  useDeleteDictData: (...args: any[]) => mockUseDeleteDictData(...args),
  useCreateDictData: (...args: any[]) => mockUseCreateDictData(...args),
  useUpdateDictData: (...args: any[]) => mockUseUpdateDictData(...args),
  useDictDataById: (...args: any[]) => mockUseDictDataById(...args),
}));

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

describe('DictTypeList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseDeleteDictType.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mockUseCreateDictType.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mockUseUpdateDictType.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mockUseDeleteDictData.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mockUseCreateDictData.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mockUseUpdateDictData.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mockUseDictDatasByType.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
    });
  });

  it('should render page title', async () => {
    mockUseDictTypes.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });

    const { DictTypeList } = await import('../DictTypeList');
    const queryClient = createTestQueryClient();
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(QueryClientProvider, { client: queryClient },
          React.createElement(DictTypeList)
        )
      )
    );

    expect(screen.getByText('字典类型')).toBeInTheDocument();
    expect(screen.getByText('字典数据')).toBeInTheDocument();
  });

  it('should display loading state for dict types', async () => {
    mockUseDictTypes.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });

    const { DictTypeList } = await import('../DictTypeList');
    const queryClient = createTestQueryClient();
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(QueryClientProvider, { client: queryClient },
          React.createElement(DictTypeList)
        )
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render dict type table with data', async () => {
    mockUseDictTypes.mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              dictName: '用户性别',
              dictType: 'sys_user_sex',
              status: '0',
              createTime: '2024-01-15T08:00:00Z',
              updateTime: '2024-01-15T08:00:00Z',
              remark: '用户性别列表',
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    });

    const { DictTypeList } = await import('../DictTypeList');
    const queryClient = createTestQueryClient();
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(QueryClientProvider, { client: queryClient },
          React.createElement(DictTypeList)
        )
      )
    );

    await waitFor(() => {
      expect(screen.getByText('用户性别')).toBeInTheDocument();
      expect(screen.getByText('sys_user_sex')).toBeInTheDocument();
    });
  });

  it('should show create button for dict types', async () => {
    mockUseDictTypes.mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    });

    const { DictTypeList } = await import('../DictTypeList');
    const queryClient = createTestQueryClient();
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(QueryClientProvider, { client: queryClient },
          React.createElement(DictTypeList)
        )
      )
    );

    await waitFor(() => {
      const buttons = screen.getAllByText('新增');
      expect(buttons.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('should show empty state when no dict type selected', async () => {
    mockUseDictTypes.mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    });

    const { DictTypeList } = await import('../DictTypeList');
    const queryClient = createTestQueryClient();
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(QueryClientProvider, { client: queryClient },
          React.createElement(DictTypeList)
        )
      )
    );

    await waitFor(() => {
      expect(screen.getByText('请选择一个字典类型')).toBeInTheDocument();
    });
  });
});
