import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AllocationForm } from '../AllocationForm';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useAllocations', () => ({
  useAllocationById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        assetId: 1,
        assetType: 'device',
        ownerId: 1,
        ownerType: 'user',
        quantity: 1,
        allocationDate: '2026-04-01',
        expectedReturnDate: '2026-06-30',
        returnDate: null,
        status: 'active',
        note: '研发部张三领用笔记本电脑',
        createdAt: '2026-04-01 09:00:00',
        updatedAt: '2026-04-01 09:00:00',
      },
    },
    isLoading: false,
  })),
  useCreateAllocation: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
  useUpdateAllocation: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useHistory: () => ({ push: vi.fn() }),
  };
});

describe('AllocationForm Page', () => {
  it('should render create mode title', () => {
    render(<BrowserRouter><AllocationForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('新增分配')).toBeInTheDocument();
  });

  it('should render asset type field', () => {
    render(<BrowserRouter><AllocationForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('资产类型')).toBeInTheDocument();
  });

  it('should render quantity field', () => {
    render(<BrowserRouter><AllocationForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('数量')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<BrowserRouter><AllocationForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });
});
