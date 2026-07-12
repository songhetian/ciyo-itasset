import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StocktakeForm } from '../StocktakeForm';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useStocktakes', () => ({
  useStocktakeById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        name: '2026年Q2季度盘点',
        deptId: 1,
        deptName: '研发部',
        status: 'pending',
        managerId: 1,
        managerName: '张三',
        startDate: '2026-04-01',
        endDate: '2026-04-30',
        items: [],
        createdAt: '2026-03-20 09:00:00',
        updatedAt: '2026-03-20 09:00:00',
      },
    },
    isLoading: false,
  })),
  useCreateStocktake: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
  useUpdateStocktake: vi.fn(() => ({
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

describe('StocktakeForm Page', () => {
  it('should render create mode title', () => {
    render(<BrowserRouter><StocktakeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('新建盘点')).toBeInTheDocument();
  });

  it('should render name field', () => {
    render(<BrowserRouter><StocktakeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('盘点名称')).toBeInTheDocument();
  });

  it('should render department field', () => {
    render(<BrowserRouter><StocktakeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('部门')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<BrowserRouter><StocktakeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });
});
