import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useJobLogs', () => ({
  useJobLogs: vi.fn(),
  useDeleteJobLog: vi.fn(),
  useClearJobLogs: vi.fn(),
  useJobLogById: vi.fn(),
}));

describe('JobLogList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useJobLogs, useDeleteJobLog, useClearJobLogs, useJobLogById } = await import('../../../hooks/useJobLogs');
    vi.mocked(useJobLogs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useDeleteJobLog).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useClearJobLogs).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useJobLogById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { JobLogList } = await import('../JobLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobLogList)
      )
    );

    expect(screen.getByText('任务日志')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useJobLogs, useDeleteJobLog, useClearJobLogs, useJobLogById } = await import('../../../hooks/useJobLogs');
    vi.mocked(useJobLogs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useDeleteJobLog).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useClearJobLogs).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useJobLogById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { JobLogList } = await import('../JobLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobLogList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render job log table with data', async () => {
    const { useJobLogs, useDeleteJobLog, useClearJobLogs, useJobLogById } = await import('../../../hooks/useJobLogs');

    vi.mocked(useJobLogs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              jobName: '数据备份',
              jobGroup: 'DEFAULT',
              invokeTarget: 'backupTask.run()',
              jobMessage: '备份完成',
              status: '0',
              exceptionInfo: '',
              createTime: '2024-01-15T08:00:00Z',
            },
          ],
          total: 1,
          pageNum: 1,
          pageSize: 20,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteJobLog).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useClearJobLogs).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useJobLogById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { JobLogList } = await import('../JobLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('数据备份')).toBeInTheDocument();
      expect(screen.getByText('DEFAULT')).toBeInTheDocument();
      expect(screen.getByText('备份完成')).toBeInTheDocument();
    });
  });

  it('should show clear button', async () => {
    const { useJobLogs, useDeleteJobLog, useClearJobLogs, useJobLogById } = await import('../../../hooks/useJobLogs');

    vi.mocked(useJobLogs).mockReturnValue({
      data: { data: { list: [], total: 0, pageNum: 1, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteJobLog).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useClearJobLogs).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useJobLogById).mockReturnValue({ data: undefined, isLoading: false } as any);

    const { JobLogList } = await import('../JobLogList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobLogList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('清空日志')).toBeInTheDocument();
    });
  });
});
