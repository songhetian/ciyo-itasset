import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ModelDetail } from '../ModelDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useModels', () => ({
  useModelById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        name: 'ThinkPad X1 Carbon Gen 11',
        modelNumber: 'TP-X1C-G11',
        categoryId: 2,
        accessories: [
          {
            accessoryId: 1,
            quantity: 1,
            accessory: {
              id: 1,
              name: 'CPU - Intel i7-1365U',
              assetNumber: 'ACC-CPU-001',
              specifications: '10核12线程',
            },
          },
          {
            accessoryId: 2,
            quantity: 1,
            accessory: {
              id: 2,
              name: '内存 - 16GB DDR4',
              assetNumber: 'ACC-RAM-001',
              specifications: '3200MHz',
            },
          },
          {
            accessoryId: 3,
            quantity: 1,
            accessory: {
              id: 3,
              name: '硬盘 - 512GB SSD',
              assetNumber: 'ACC-SSD-001',
              specifications: 'NVMe PCIe 4.0',
            },
          },
        ],
        createTime: '2026-01-15 10:00:00',
        updateTime: '2026-03-20 14:30:00',
        createBy: 1,
        updateBy: 1,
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

describe('ModelDetail Page', () => {
  it('should render back button', () => {
    render(<BrowserRouter><ModelDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render model name', () => {
    render(<BrowserRouter><ModelDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('ThinkPad X1 Carbon Gen 11').length).toBeGreaterThan(0);
  });

  it('should render model number', () => {
    render(<BrowserRouter><ModelDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('TP-X1C-G11').length).toBeGreaterThan(0);
  });

  it('should render accessories list', () => {
    render(<BrowserRouter><ModelDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('配件组合')).toBeInTheDocument();
    expect(screen.getByText('CPU - Intel i7-1365U')).toBeInTheDocument();
    expect(screen.getByText('内存 - 16GB DDR4')).toBeInTheDocument();
    expect(screen.getByText('硬盘 - 512GB SSD')).toBeInTheDocument();
  });
});
