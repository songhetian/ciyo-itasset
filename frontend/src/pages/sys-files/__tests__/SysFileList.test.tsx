import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useSysFiles', () => ({
  useSysFiles: vi.fn(),
  useDeleteSysFile: vi.fn(),
  useUploadFile: vi.fn(),
  useSysFileById: vi.fn(),
}));

describe('SysFileList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useSysFiles } = await import('../../../hooks/useSysFiles');
    vi.mocked(useSysFiles).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { SysFileList } = await import('../SysFileList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(SysFileList)
      )
    );

    expect(screen.getByText('文件管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useSysFiles } = await import('../../../hooks/useSysFiles');
    vi.mocked(useSysFiles).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { SysFileList } = await import('../SysFileList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(SysFileList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render file table with data', async () => {
    const { useSysFiles, useDeleteSysFile } = await import('../../../hooks/useSysFiles');

    vi.mocked(useSysFiles).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              originName: 'test.pdf',
              fileName: '123_test.pdf',
              filePath: '/uploads/123_test.pdf',
              fileSize: 102400,
              fileType: 'application/pdf',
              fileExt: 'pdf',
              bucketName: 'default',
              status: '0',
              createTime: '2024-01-15T08:00:00Z',
              updateTime: null,
              createBy: 1,
              updateBy: null,
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteSysFile).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { SysFileList } = await import('../SysFileList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(SysFileList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('test.pdf')).toBeInTheDocument();
      expect(screen.getByText('application/pdf')).toBeInTheDocument();
    });
  });

  it('should show upload button', async () => {
    const { useSysFiles, useDeleteSysFile } = await import('../../../hooks/useSysFiles');

    vi.mocked(useSysFiles).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteSysFile).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { SysFileList } = await import('../SysFileList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(SysFileList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('上传文件')).toBeInTheDocument();
    });
  });
});
