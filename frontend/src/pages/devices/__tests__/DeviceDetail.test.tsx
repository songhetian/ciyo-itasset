import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DeviceDetail } from '../DeviceDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useDevices', () => ({
  useDeviceById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        name: '测试设备',
        deviceNo: 'DEV-001',
        categoryId: 1,
        categoryName: '电脑',
        brandId: 1,
        brandName: '联想',
        modelId: 1,
        modelName: 'ThinkPad',
        serialNumber: 'SN12345',
        assetStatus: 'using',
        deptId: 1,
        deptName: '研发部',
        assignedTo: 1,
        assignedToName: '张三',
        purchaseDate: '2025-01-01',
        price: 5000,
        location: '北京',
        description: '测试设备描述',
        createTime: '2025-01-01',
        updateTime: '2025-01-01',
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