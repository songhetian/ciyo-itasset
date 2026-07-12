import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RepairDetail } from '../RepairDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useRepairs', () => ({
  useRepairById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        deviceId: 1,
        deviceName: 'ThinkPad X1',
        deviceNo: 'DEV-001',
        failureId: 1,
        failureName: '屏幕闪烁',
        maintenanceType: '屏幕维修申请',
        description: '屏幕闪烁严重，需要维修',
        status: 'pending',
        assigneeId: 1,
        assigneeName: '张三',
        completeTime: null,
        createTime: '2026-04-10 09:30:00',
        updateTime: '2026-04-10 09:30:00',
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

describe('RepairDetail Page', () => {
  it('should render back button', () => {
    render(<BrowserRouter><RepairDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render repair title', () => {
    render(<BrowserRouter><RepairDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('屏幕维修申请').length).toBeGreaterThan(0);
  });

  it('should render device name', () => {
    render(<BrowserRouter><RepairDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('ThinkPad X1 (DEV-001)')).toBeInTheDocument();
  });

  it('should render status tag', () => {
    render(<BrowserRouter><RepairDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('待处理').length).toBeGreaterThan(0);
  });
});
