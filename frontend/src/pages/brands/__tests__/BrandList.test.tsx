import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useBrands', () => ({
  useBrands: vi.fn(),
  useDeleteBrand: vi.fn(),
  useCreateBrand: vi.fn(),
  useUpdateBrand: vi.fn(),
  useBrandById: vi.fn(),
}));

describe('BrandList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useBrands } = await import('../../../hooks/useBrands');
    vi.mocked(useBrands).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { BrandList } = await import('../BrandList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(BrandList)
      )
    );

    expect(screen.getByText('品牌管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useBrands } = await import('../../../hooks/useBrands');
    vi.mocked(useBrands).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { BrandList } = await import('../BrandList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(BrandList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render brand table with data', async () => {
    const { useBrands, useDeleteBrand } = await import('../../../hooks/useBrands');

    vi.mocked(useBrands).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              name: '华为',
              description: '华为技术有限公司',
              createTime: '2024-01-15T08:00:00Z',
              updateTime: '2024-01-15T08:00:00Z',
              createBy: 1,
              updateBy: 1,
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteBrand).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { BrandList } = await import('../BrandList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(BrandList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('华为')).toBeInTheDocument();
      expect(screen.getByText('华为技术有限公司')).toBeInTheDocument();
    });
  });

  it('should show create button', async () => {
    const { useBrands, useDeleteBrand } = await import('../../../hooks/useBrands');

    vi.mocked(useBrands).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteBrand).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { BrandList } = await import('../BrandList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(BrandList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增品牌')).toBeInTheDocument();
    });
  });
});
