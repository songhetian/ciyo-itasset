import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FaultDetail } from '../FaultDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useFaults', () => ({
  useFaultById: vi.fn(() => ({
    data: {
      data: {
        id: '1',
        deviceId: '1',
        deviceName: 'ThinkPad X1',
        deviceAssetNo: 'DEV-001',
        title: '屏幕闪烁',
        description: '屏幕偶尔会闪烁，影响使用',
        severity: 'medium',
        status: 'processing',
        reporter: '张三',
        reporterId: '1',
        reportedAt: '2026-04-10 09:30:00',
        handler: '李四',
        handlerId: '2',
        handledAt: '2026-04-10 14:00:00',
        resolution: '正在检查屏幕排线',
        createdAt: '2026-04-10 09:30:00',
        updatedAt: '2026-04-10 14:00:00',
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

describe('FaultDetail Page', () => {
  it('should render back button', () => {
    render(<BrowserRouter><FaultDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render fault title', () => {
    render(<BrowserRouter><FaultDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('屏幕闪烁').length).toBeGreaterThan(0);
  });

  it('should render device name', () => {
    render(<BrowserRouter><FaultDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('ThinkPad X1 (DEV-001)')).toBeInTheDocument();
  });

  it('should render status tag', () => {
    render(<BrowserRouter><FaultDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('处理中').length).toBeGreaterThan(0);
  });
});
