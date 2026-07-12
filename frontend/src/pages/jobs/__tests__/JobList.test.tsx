import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useJobs', () => ({
  useJobs: vi.fn(),
  useDeleteJob: vi.fn(),
  useCreateJob: vi.fn(),
  useUpdateJob: vi.fn(),
  useJobById: vi.fn(),
  useRunJob: vi.fn(),
  usePauseJob: vi.fn(),
  useResumeJob: vi.fn(),
}));

describe('JobList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useJobs, useDeleteJob, useCreateJob, useUpdateJob, useRunJob, usePauseJob, useResumeJob } = await import('../../../hooks/useJobs');
    vi.mocked(useJobs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useDeleteJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRunJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(usePauseJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useResumeJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { JobList } = await import('../JobList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobList)
      )
    );

    expect(screen.getByText('定时任务管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useJobs, useDeleteJob, useCreateJob, useUpdateJob, useRunJob, usePauseJob, useResumeJob } = await import('../../../hooks/useJobs');
    vi.mocked(useJobs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useDeleteJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRunJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(usePauseJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useResumeJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { JobList } = await import('../JobList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render job table with data', async () => {
    const { useJobs, useDeleteJob, useCreateJob, useUpdateJob, useRunJob, usePauseJob, useResumeJob } = await import('../../../hooks/useJobs');

    vi.mocked(useJobs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              jobName: '数据备份',
              jobGroup: 'DEFAULT',
              invokeTarget: 'backupTask.run()',
              cronExpression: '0 0 2 * * ?',
              misfirePolicy: '3',
              concurrent: true,
              status: true,
              startTime: null,
              endTime: null,
              createBy: 1,
              createTime: '2024-01-15T08:00:00Z',
              updateBy: null,
              updateTime: null,
              remark: '每日凌晨2点备份数据',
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

    vi.mocked(useDeleteJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRunJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(usePauseJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useResumeJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRunJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(usePauseJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useResumeJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { JobList } = await import('../JobList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('数据备份')).toBeInTheDocument();
      expect(screen.getByText('DEFAULT')).toBeInTheDocument();
      expect(screen.getByText('0 0 2 * * ?')).toBeInTheDocument();
    });
  });

  it('should show create button', async () => {
    const { useJobs, useDeleteJob, useCreateJob, useUpdateJob, useRunJob, usePauseJob, useResumeJob } = await import('../../../hooks/useJobs');

    vi.mocked(useJobs).mockReturnValue({
      data: { data: { list: [], total: 0, pageNum: 1, pageSize: 20 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRunJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(usePauseJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useResumeJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useRunJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(usePauseJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useResumeJob).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { JobList } = await import('../JobList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(JobList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增任务')).toBeInTheDocument();
    });
  });
});
