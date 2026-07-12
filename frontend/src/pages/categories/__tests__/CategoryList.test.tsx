import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useCategories', () => ({
  useCategories: vi.fn(() => ({ data: undefined, isLoading: false })),
  useCategoryTree: vi.fn(() => ({ data: undefined, isLoading: false })),
  useCreateCategory: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useUpdateCategory: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useDeleteCategory: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useCategoryById: vi.fn(() => ({ data: undefined, isLoading: false })),
}));

describe('CategoryList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useCategoryTree } = await import('../../../hooks/useCategories');
    vi.mocked(useCategoryTree).mockReturnValue({
      data: { data: [] },
      isLoading: false,
    } as any);

    const { CategoryList } = await import('../CategoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CategoryList)
      )
    );

    expect(screen.getByText('分类管理')).toBeInTheDocument();
  });

  it('should display type tabs (配件分类 / 设备分类)', async () => {
    const { useCategoryTree } = await import('../../../hooks/useCategories');
    vi.mocked(useCategoryTree).mockReturnValue({
      data: { data: [] },
      isLoading: false,
    } as any);

    const { CategoryList } = await import('../CategoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CategoryList)
      )
    );

    expect(screen.getByText('配件分类')).toBeInTheDocument();
    expect(screen.getByText('设备分类')).toBeInTheDocument();
  });

  it('should show loading state', async () => {
    const { useCategoryTree } = await import('../../../hooks/useCategories');
    vi.mocked(useCategoryTree).mockReturnValue({
      data: undefined,
      isLoading: true,
    } as any);

    const { CategoryList } = await import('../CategoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CategoryList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render tree with root categories', async () => {
    const { useCategoryTree, useDeleteCategory } = await import('../../../hooks/useCategories');

    const mockCategories = [
      {
        id: 1,
        name: '配件分类',
        code: 'ACC',
        parentId: null,
        categoryType: 'ACCESSORY',
        createTime: '2024-01-15T08:00:00Z',
        updateTime: null,
      },
    ];

    vi.mocked(useCategoryTree).mockReturnValue({
      data: { data: mockCategories },
      isLoading: false,
    } as any);

    vi.mocked(useDeleteCategory).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CategoryList } = await import('../CategoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CategoryList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('配件分类')).toBeInTheDocument();
    });
  });

  it('should show add root category button', async () => {
    const { useCategoryTree, useDeleteCategory } = await import('../../../hooks/useCategories');

    vi.mocked(useCategoryTree).mockReturnValue({
      data: { data: [] },
      isLoading: false,
    } as any);
    vi.mocked(useDeleteCategory).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CategoryList } = await import('../CategoryList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CategoryList)
      )
    );

    expect(screen.getByText('新增根分类')).toBeInTheDocument();
  });
});
