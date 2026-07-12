import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useAnnouncements', () => ({
  useAnnouncements: vi.fn(),
  useDeleteAnnouncement: vi.fn(),
  useCreateAnnouncement: vi.fn(),
  useUpdateAnnouncement: vi.fn(),
  useAnnouncementById: vi.fn(),
}));

describe('AnnouncementList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useAnnouncements, useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement } = await import('../../../hooks/useAnnouncements');
    vi.mocked(useAnnouncements).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    vi.mocked(useCreateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AnnouncementList } = await import('../AnnouncementList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AnnouncementList)
      )
    );

    expect(screen.getByText('通知公告管理')).toBeInTheDocument();
  });

  it('should display create button', async () => {
    const { useAnnouncements, useDeleteAnnouncement, useCreateAnnouncement, useUpdateAnnouncement } = await import('../../../hooks/useAnnouncements');

    vi.mocked(useAnnouncements).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AnnouncementList } = await import('../AnnouncementList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AnnouncementList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增公告')).toBeInTheDocument();
    });
  });

  it('should render announcement table with data', async () => {
    const { useAnnouncements, useDeleteAnnouncement, useCreateAnnouncement, useUpdateAnnouncement } = await import('../../../hooks/useAnnouncements');

    vi.mocked(useAnnouncements).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              title: '系统维护通知',
              content: '本周六凌晨2点进行系统维护',
              priority: 'H',
              msgCategory: '1',
              sendStatus: '1',
              sender: '管理员',
              sendTime: '2024-01-15T08:00:00Z',
              createTime: '2024-01-15T08:00:00Z',
              updateTime: '2024-01-15T08:00:00Z',
              remark: null,
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AnnouncementList } = await import('../AnnouncementList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AnnouncementList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('系统维护通知')).toBeInTheDocument();
    });
  });

  it('should display search input', async () => {
    const { useAnnouncements, useDeleteAnnouncement, useCreateAnnouncement, useUpdateAnnouncement } = await import('../../../hooks/useAnnouncements');

    vi.mocked(useAnnouncements).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateAnnouncement).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { AnnouncementList } = await import('../AnnouncementList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AnnouncementList)
      )
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('搜索标题')).toBeInTheDocument();
    });
  });
});
