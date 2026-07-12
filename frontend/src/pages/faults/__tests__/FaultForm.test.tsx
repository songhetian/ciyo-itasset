import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useFaults', () => ({
  useFaultById: vi.fn(() => ({ data: undefined, isLoading: false })),
  useCreateFault: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
    isSuccess: false,
  })),
  useUpdateFault: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
    isSuccess: false,
  })),
}));

describe('FaultForm Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render create form title', async () => {
    const { useFaultById } = await import('../../../hooks/useFaults');
    vi.mocked(useFaultById).mockReturnValue({
      data: undefined,
      isLoading: false,
    } as any);

    const { FaultForm } = await import('../FaultForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultForm, { mode: 'create' })
      )
    );

    expect(screen.getByText('上报故障')).toBeInTheDocument();
  });

  it('should render back button', async () => {
    const { useFaultById } = await import('../../../hooks/useFaults');
    vi.mocked(useFaultById).mockReturnValue({
      data: undefined,
      isLoading: false,
    } as any);

    const { FaultForm } = await import('../FaultForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultForm, { mode: 'create' })
      )
    );

    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render form fields', async () => {
    const { useFaultById } = await import('../../../hooks/useFaults');
    vi.mocked(useFaultById).mockReturnValue({
      data: undefined,
      isLoading: false,
    } as any);

    const { FaultForm } = await import('../FaultForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultForm, { mode: 'create' })
      )
    );

    expect(screen.getByText('故障标题')).toBeInTheDocument();
    expect(screen.getByText('设备ID')).toBeInTheDocument();
    expect(screen.getByText('严重程度')).toBeInTheDocument();
    expect(screen.getByText('故障描述')).toBeInTheDocument();
  });

  it('should render edit form title', async () => {
    const { useFaultById } = await import('../../../hooks/useFaults');
    vi.mocked(useFaultById).mockReturnValue({
      data: {
        data: {
          id: '1',
          title: '测试故障',
          deviceId: 'dev1',
          severity: 'medium',
          description: '测试描述',
        },
      },
      isLoading: false,
    } as any);

    const { FaultForm } = await import('../FaultForm');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(FaultForm, { mode: 'edit', id: '1' })
      )
    );

    expect(screen.getByText('编辑故障')).toBeInTheDocument();
  });
});
