import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RepairDetail } from '../RepairDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useRepairs', () => ({
  useRepairById: vi.fn(() => ({
    data: {
      data: {
        id: '1',
        deviceId: '1',
        deviceName: 'ThinkPad X1',
        deviceAssetNo: 'DEV-001',
        faultId: '1',
        faultTitle: '屏幕闪烁',
        title: '屏幕维修申请',
        description: '屏幕闪烁严重，需要维修',
        status: 'pending',
        priority: 'medium',
        applicant: '张三',
        applicantId: '1',
        appliedAt: '2026-04-10 09:30:00',
        approver: '',
        approverId: '',
        approvedAt: '',
        approvalComment: '',
        repairPerson: '',
        expectedCost: 500,
        actualCost: 0,
        expectedCompleteDate: '2026-04-20',
        actualCompleteDate: '',
        repairResult: '',
        createdAt: '2026-04-10 09:30:00',
        updatedAt: '2026-04-10 09:30:00',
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
    expect(screen.getAllByText('待审批').length).toBeGreaterThan(0);
  });
});
