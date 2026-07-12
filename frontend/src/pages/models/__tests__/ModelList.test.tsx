import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

const mockSetParams = vi.fn();
const mockSearchParamsState = {
  keyword: '',
  categoryId: '',
  pageNum: 1,
  pageSize: 20,
};

vi.mock('../../../hooks/useModels', () => ({
  useModels: vi.fn(),
  useCreateModel: vi.fn(),
  useUpdateModel: vi.fn(),
  useDeleteModel: vi.fn(),
}));

vi.mock('../../../hooks/useSearchParams', () => ({
  useSearchParams: vi.fn(() => [mockSearchParamsState, mockSetParams]),
}));

describe('ModelList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsState.keyword = '';
    mockSearchParamsState.categoryId = '';
    mockSearchParamsState.pageNum = 1;
    mockSearchParamsState.pageSize = 20;
  });

  it('should render page title', async () => {
    const { useModels, useCreateModel, useUpdateModel, useDeleteModel } = await import('../../../hooks/useModels');
    vi.mocked(useModels).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ModelList } = await import('../ModelList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ModelList)
      )
    );

    expect(screen.getByText('型号管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useModels, useCreateModel, useUpdateModel, useDeleteModel } = await import('../../../hooks/useModels');
    vi.mocked(useModels).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ModelList } = await import('../ModelList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ModelList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render table with data', async () => {
    const { useModels, useCreateModel, useUpdateModel, useDeleteModel } = await import('../../../hooks/useModels');

    vi.mocked(useModels).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              name: 'ThinkPad T14',
              modelNumber: 'T14-GEN4',
              categoryId: 2,
              accessories: [],
              createTime: '2024-01-15T08:00:00Z',
            },
            {
              id: 2,
              name: 'Dell OptiPlex 7090',
              modelNumber: 'OPTI-7090',
              categoryId: 1,
              accessories: [],
              createTime: '2024-02-01T08:00:00Z',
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

    vi.mocked(useCreateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ModelList } = await import('../ModelList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ModelList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('ThinkPad T14')).toBeInTheDocument();
      expect(screen.getByText('T14-GEN4')).toBeInTheDocument();
      expect(screen.getByText('笔记本')).toBeInTheDocument();
      expect(screen.getByText('Dell OptiPlex 7090')).toBeInTheDocument();
      expect(screen.getByText('OPTI-7090')).toBeInTheDocument();
      expect(screen.getByText('台式机')).toBeInTheDocument();
    });
  });

  it('should show empty state', async () => {
    const { useModels, useCreateModel, useUpdateModel, useDeleteModel } = await import('../../../hooks/useModels');

    vi.mocked(useModels).mockReturnValue({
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

    vi.mocked(useCreateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteModel).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { ModelList } = await import('../ModelList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ModelList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('暂无数据')).toBeInTheDocument();
    });
  });
});
