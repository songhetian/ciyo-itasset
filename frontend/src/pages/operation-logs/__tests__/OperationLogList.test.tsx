import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useOperationLogs', () => ({
  useOperationLogs: vi.fn(),
  useOperationLog: vi.fn(),
}));

describe('OperationLogList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useOperationLogs, useOperationLog } = await import('../../../hooks/useOperationLogs');
    
    vi.mocked(useOperationLogs).mockReturnValue({
      data: undefined,
      isLoading: true,
    } as any);
    
    vi.mocked(useOperationLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);

    const { OperationLogList } = await import('../OperationLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperationLogList)
      )
    );

    expect(screen.getByText('操作日志')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useOperationLogs, useOperationLog } = await import('../../../hooks/useOperationLogs');
    
    vi.mocked(useOperationLogs).mockReturnValue({
      data: undefined,
      isLoading: true,
    } as any);
    
    vi.mocked(useOperationLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);

    const { OperationLogList } = await import('../OperationLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperationLogList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render filter section', async () => {
    const { useOperationLogs, useOperationLog } = await import('../../../hooks/useOperationLogs');
    
    vi.mocked(useOperationLogs).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
    } as any);
    
    vi.mocked(useOperationLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);

    const { OperationLogList } = await import('../OperationLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperationLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('导出')).toBeInTheDocument();
    });
  });

  it('should render table with log data', async () => {
    const { useOperationLogs, useOperationLog } = await import('../../../hooks/useOperationLogs');
    
    vi.mocked(useOperationLogs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              operatorName: 'admin',
              operationType: 'create',
              entityType: 'device',
              entityId: 100,
              operationTime: '2026-07-10T10:00:00Z',
              ipAddress: '127.0.0.1',
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
    } as any);
    
    vi.mocked(useOperationLog).mockReturnValue({
      data: null,
      isLoading: false,
    } as any);

    const { OperationLogList } = await import('../OperationLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(OperationLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('admin')).toBeInTheDocument();
    });
  });
});
