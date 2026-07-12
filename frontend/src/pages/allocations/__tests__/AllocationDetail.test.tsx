import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AllocationDetail } from '../AllocationDetail';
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
  useReturnAllocation: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ id: '1' }),
    useHistory: () => ({ push: vi.fn() }),
  };
});

describe('AllocationDetail Page', () => {
  it('should render back button', () => {
    render(<BrowserRouter><AllocationDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render status tag', () => {
    render(<BrowserRouter><AllocationDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('使用中').length).toBeGreaterThan(0);
  });

  it('should render asset type', () => {
    render(<BrowserRouter><AllocationDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('设备')).toBeInTheDocument();
  });

  it('should render note', () => {
    render(<BrowserRouter><AllocationDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('研发部张三领用笔记本电脑')).toBeInTheDocument();
  });
});
