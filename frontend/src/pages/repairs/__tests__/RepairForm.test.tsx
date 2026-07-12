import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useRepairs', () => ({
  useRepairById: vi.fn(() => ({ data: undefined, isLoading: false })),
  useCreateRepair: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
    isSuccess: false,
  })),
  useUpdateRepair: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
    isSuccess: false,
  })),
}));

describe('RepairForm Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render create form title', async () => {
    const { useRepairById } = await import('../../../hooks/useRepairs');
    vi.mocked(useRepairById).mockReturnValue({
      data: undefined,
      isLoading: false,
    } as any);

    const { RepairForm } = await import('../RepairForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairForm, { mode: 'create' })
      )
    );

    expect(screen.getByText('新增维修申请')).toBeInTheDocument();
  });

  it('should render back button', async () => {
    const { useRepairById } = await import('../../../hooks/useRepairs');
    vi.mocked(useRepairById).mockReturnValue({
      data: undefined,
      isLoading: false,
    } as any);

    const { RepairForm } = await import('../RepairForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairForm, { mode: 'create' })
      )
    );

    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render form component', async () => {
    const { useRepairById } = await import('../../../hooks/useRepairs');
    vi.mocked(useRepairById).mockReturnValue({
      data: undefined,
      isLoading: false,
    } as any);

    const { RepairForm } = await import('../RepairForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairForm, { mode: 'create' })
      )
    );

    expect(document.querySelector('.arco-form')).toBeInTheDocument();
    expect(screen.getByText('维修标题')).toBeInTheDocument();
    expect(screen.getByText('提交')).toBeInTheDocument();
    expect(screen.getByText('取消')).toBeInTheDocument();
  });

  it('should render edit form title', async () => {
    const { useRepairById } = await import('../../../hooks/useRepairs');
    vi.mocked(useRepairById).mockReturnValue({
      data: {
        data: {
          id: '1',
          title: '测试维修',
          deviceId: 'dev1',
          faultId: 'fault1',
          priority: 'medium',
          description: '测试描述',
          expectedCost: 500,
          expectedCompleteDate: '2024-06-01',
        },
      },
      isLoading: false,
    } as any);

    const { RepairForm } = await import('../RepairForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(RepairForm, { mode: 'edit', id: '1' })
      )
    );

    expect(screen.getByText('编辑维修申请')).toBeInTheDocument();
  });
});
