import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DeviceDetail } from '../DeviceDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useDevices', () => ({
  useDeviceById: vi.fn(() => ({
    data: {
      data: {
        id: '1',
        name: '测试设备',
        assetNo: 'DEV-001',
        category: '电脑',
        brand: '联想',
        model: 'ThinkPad',
        serialNumber: 'SN12345',
        status: 'in_use',
        department: '研发部',
        owner: '张三',
        purchaseDate: '2025-01-01',
        warrantyExpireDate: '2026-01-01',
        price: 5000,
        location: '北京',
        description: '测试设备描述',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01',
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

describe('DeviceDetail Page', () => {
  it('should render device name as page title', () => {
    render(<BrowserRouter><DeviceDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('测试设备')).toBeInTheDocument();
  });

  it('should render status tag', () => {
    render(<BrowserRouter><DeviceDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('使用中')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<BrowserRouter><DeviceDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render edit button', () => {
    render(<BrowserRouter><DeviceDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('编辑')).toBeInTheDocument();
  });
});