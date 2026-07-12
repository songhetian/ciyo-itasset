import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/usePosts', () => ({
  usePosts: vi.fn(),
  useDeletePost: vi.fn(),
  useCreatePost: vi.fn(),
  useUpdatePost: vi.fn(),
  usePostById: vi.fn(),
}));

describe('PostList Page', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    const { usePosts, useDeletePost, useCreatePost, useUpdatePost } = await import('../../../hooks/usePosts');
    vi.mocked(usePosts).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeletePost).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreatePost).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdatePost).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
  });

  it('should render page title', async () => {
    const { usePosts } = await import('../../../hooks/usePosts');
    vi.mocked(usePosts).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { PostList } = await import('../PostList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(PostList)
      )
    );

    expect(screen.getByText('岗位管理')).toBeInTheDocument();
  });

  it('should show create button', async () => {
    const { usePosts, useDeletePost } = await import('../../../hooks/usePosts');

    vi.mocked(usePosts).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeletePost).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { PostList } = await import('../PostList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(PostList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增岗位')).toBeInTheDocument();
    });
  });

  it('should render post table with data', async () => {
    const { usePosts, useDeletePost } = await import('../../../hooks/usePosts');

    vi.mocked(usePosts).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              postCode: 'CEO',
              postName: '首席执行官',
              postSort: 1,
              level: 1,
              leaderPost: 1,
              status: '0',
              createTime: '2024-01-15T08:00:00Z',
              updateTime: '2024-01-15T08:00:00Z',
              remark: '公司最高领导',
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeletePost).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { PostList } = await import('../PostList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(PostList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('首席执行官')).toBeInTheDocument();
      expect(screen.getByText('CEO')).toBeInTheDocument();
    });
  });

  it('should show search input', async () => {
    const { usePosts, useDeletePost } = await import('../../../hooks/usePosts');

    vi.mocked(usePosts).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeletePost).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { PostList } = await import('../PostList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(PostList)
      )
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('搜索岗位名称/编码')).toBeInTheDocument();
    });
  });
});
