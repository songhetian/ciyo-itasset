import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useAccessories', () => ({
  useAccessoryById: vi.fn(() => ({ data: undefined, isLoading: false })),
  useCreateAccessory: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
    isSuccess: false,
  })),
  useUpdateAccessory: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
    isSuccess: false,
  })),
}));

describe('AccessoryForm - Create Mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render create form title', async () => {
    const { useCreateAccessory } = await import('../../../hooks/useAccessories');
    vi.mocked(useCreateAccessory).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { AccessoryForm } = await import('../AccessoryForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryForm, { mode: 'create' })
      )
    );

    expect(screen.getByText('新增配件')).toBeInTheDocument();
  });

  it('should render all form fields', async () => {
    const { useCreateAccessory } = await import('../../../hooks/useAccessories');
    vi.mocked(useCreateAccessory).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { AccessoryForm } = await import('../AccessoryForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryForm, { mode: 'create' })
      )
    );

    expect(screen.getByLabelText('配件名称')).toBeInTheDocument();
    expect(screen.getByText('分类')).toBeInTheDocument();
    expect(screen.getByLabelText('品牌')).toBeInTheDocument();
    expect(screen.getByLabelText('型号')).toBeInTheDocument();
    expect(screen.getByLabelText('规格')).toBeInTheDocument();
    expect(screen.getByLabelText('库存')).toBeInTheDocument();
    expect(screen.getByLabelText('预警阈值')).toBeInTheDocument();
    expect(screen.getByLabelText('单位')).toBeInTheDocument();
    expect(screen.getByLabelText('单价（元）')).toBeInTheDocument();
    expect(screen.getByLabelText('备注')).toBeInTheDocument();
  });
});

describe('AccessoryForm - Edit Mode', () => {
  it('should load existing accessory data', async () => {
    const mockAccessory = {
      id: '1',
      name: 'Existing Accessory',
      category: 'mouse',
      brand: 'Logitech',
      model: 'MX 3',
      spec: '蓝牙',
      stock: 100,
      warningThreshold: 20,
      unit: '个',
      price: 599,
      description: '测试配件',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    const { useAccessoryById } = await import('../../../hooks/useAccessories');
    vi.mocked(useAccessoryById).mockReturnValue({
      data: { data: mockAccessory },
      isLoading: false,
    } as any);

    const { useUpdateAccessory } = await import('../../../hooks/useAccessories');
    vi.mocked(useUpdateAccessory).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any);

    const { AccessoryForm } = await import('../AccessoryForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AccessoryForm, { mode: 'edit', id: '1' })
      )
    );

    expect(screen.getByDisplayValue('Existing Accessory')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Logitech')).toBeInTheDocument();
  });
});