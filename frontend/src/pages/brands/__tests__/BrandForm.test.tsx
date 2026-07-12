import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useBrands', () => ({
  useBrandById: vi.fn(() => ({ data: undefined, isLoading: false })),
  useCreateBrand: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useUpdateBrand: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
}));

describe('BrandForm - Create Mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render create form title', async () => {
    const { useCreateBrand } = await import('../../../hooks/useBrands');
    vi.mocked(useCreateBrand).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { BrandForm } = await import('../BrandForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(BrandForm, { mode: 'create' })
      )
    );

    expect(screen.getByText('新增品牌')).toBeInTheDocument();
  });

  it('should render all form fields', async () => {
    const { useCreateBrand } = await import('../../../hooks/useBrands');
    vi.mocked(useCreateBrand).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { BrandForm } = await import('../BrandForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(BrandForm, { mode: 'create' })
      )
    );

    expect(screen.getByLabelText('品牌名称')).toBeInTheDocument();
    expect(screen.getByLabelText('描述')).toBeInTheDocument();
  });
});

describe('BrandForm - Edit Mode', () => {
  it('should load existing brand data', async () => {
    const mockBrand = {
      id: 1,
      name: '华为',
      description: '华为技术有限公司',
      createTime: '2024-01-01T00:00:00Z',
      updateTime: '2024-01-01T00:00:00Z',
      createBy: 1,
      updateBy: 1,
    };

    const { useBrandById } = await import('../../../hooks/useBrands');
    vi.mocked(useBrandById).mockReturnValue({
      data: { data: mockBrand },
      isLoading: false,
    } as any);

    const { useUpdateBrand } = await import('../../../hooks/useBrands');
    vi.mocked(useUpdateBrand).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { BrandForm } = await import('../BrandForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(BrandForm, { mode: 'edit', id: 1 })
      )
    );

    expect(screen.getByDisplayValue('华为')).toBeInTheDocument();
    expect(screen.getByDisplayValue('华为技术有限公司')).toBeInTheDocument();
  });
});
