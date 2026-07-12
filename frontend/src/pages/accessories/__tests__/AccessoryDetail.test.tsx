import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AccessoryDetail } from '../AccessoryDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useAccessories', () => ({
  useAccessoryById: vi.fn(() => ({
    data: {
      data: {
        id: '1',
        name: 'MX Master 3',
        category: 'mouse',
        brand: 'Logitech',
        model: 'MX Master 3',
        spec: '蓝牙无线',
        stock: 50,
        warningThreshold: 10,
        unit: '个',
        price: 599,
        description: '高端办公鼠标',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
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

describe('AccessoryDetail Page', () => {
  it('should render accessory name as page title', () => {
    render(<BrowserRouter><AccessoryDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('MX Master 3')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<BrowserRouter><AccessoryDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render edit button', () => {
    render(<BrowserRouter><AccessoryDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('编辑')).toBeInTheDocument();
  });

  it('should render Descriptions component', () => {
    render(<BrowserRouter><AccessoryDetail id="1" /></BrowserRouter>);
    expect(document.querySelector('.arco-descriptions')).toBeInTheDocument();
  });
});
