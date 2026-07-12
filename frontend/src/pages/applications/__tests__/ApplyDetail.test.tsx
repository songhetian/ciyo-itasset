import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ApplyDetail } from '../ApplyDetail';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useApplications', () => ({
  useApplicationById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        applyNo: 'APPLY-20240101-001',
        applyType: 'device',
        assetId: 100,
        assetType: 'device',
        applicantId: 1,
        applicantDeptId: 1,
        description: '测试申请',
        quantity: 1,
        status: 'pending',
        approverId: null,
        approvalTime: null,
        approvalNote: null,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: null,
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

describe('ApplyDetail Page', () => {
  it('should render apply no as page title', () => {
    render(<BrowserRouter><ApplyDetail id={1} /></BrowserRouter>);
    expect(screen.getByText('APPLY-20240101-001')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<BrowserRouter><ApplyDetail id={1} /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render Descriptions component', () => {
    render(<BrowserRouter><ApplyDetail id={1} /></BrowserRouter>);
    expect(document.querySelector('.arco-descriptions')).toBeInTheDocument();
  });

  it('should render status tag', () => {
    render(<BrowserRouter><ApplyDetail id={1} /></BrowserRouter>);
    expect(screen.getByText('待审批')).toBeInTheDocument();
  });
});
