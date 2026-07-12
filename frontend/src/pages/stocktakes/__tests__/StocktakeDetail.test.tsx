import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StocktakeDetail } from '../StocktakeDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useStocktakes', () => ({
  useStocktakeById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        name: '2026年Q2季度盘点',
        deptId: 1,
        deptName: '研发部',
        categoryId: null,
        status: 'in_progress',
        managerId: 1,
        managerName: '张三',
        startDate: '2026-04-01',
        endDate: '2026-04-30',
        items: [
          {
            id: 1,
            stocktakeId: 1,
            assetId: 1,
            deviceNo: 'DEV-001',
            deviceName: 'ThinkPad X1',
            status: 'normal',
            scannedBy: 1,
            scannedAt: '2026-04-15 10:30:00',
          },
          {
            id: 2,
            stocktakeId: 1,
            assetId: 2,
            deviceNo: 'DEV-002',
            deviceName: 'MacBook Pro',
            status: 'shortage',
            scannedBy: null,
            scannedAt: null,
          },
        ],
        createdAt: '2026-03-20 09:00:00',
        updatedAt: '2026-04-15 10:30:00',
      },
    },
    isLoading: false,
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

describe('StocktakeDetail Page', () => {
  it('should render stocktake name as page title', () => {
    render(<BrowserRouter><StocktakeDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('2026年Q2季度盘点').length).toBeGreaterThan(0);
  });

  it('should render status tag', () => {
    render(<BrowserRouter><StocktakeDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('进行中').length).toBeGreaterThan(0);
  });

  it('should render back button', () => {
    render(<BrowserRouter><StocktakeDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render stocktake items tab', () => {
    render(<BrowserRouter><StocktakeDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('盘点明细 (2)')).toBeInTheDocument();
  });
});
