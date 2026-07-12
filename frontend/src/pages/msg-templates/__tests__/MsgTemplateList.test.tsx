import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useMsgTemplates', () => ({
  useMsgTemplates: vi.fn(),
  useDeleteMsgTemplate: vi.fn(),
  useCreateMsgTemplate: vi.fn(),
  useUpdateMsgTemplate: vi.fn(),
  useMsgTemplateById: vi.fn(),
}));

describe('MsgTemplateList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useMsgTemplates } = await import('../../../hooks/useMsgTemplates');
    vi.mocked(useMsgTemplates).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { MsgTemplateList } = await import('../MsgTemplateList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgTemplateList)
      )
    );

    expect(screen.getByText('消息模板')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useMsgTemplates } = await import('../../../hooks/useMsgTemplates');
    vi.mocked(useMsgTemplates).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { MsgTemplateList } = await import('../MsgTemplateList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgTemplateList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render template table with data', async () => {
    const { useMsgTemplates, useDeleteMsgTemplate } = await import('../../../hooks/useMsgTemplates');

    vi.mocked(useMsgTemplates).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              templateName: '设备故障通知',
              templateCode: 'DEVICE_FAULT',
              templateContent: '您的设备{deviceName}发生故障',
              templateType: '1',
              status: '0',
              createTime: '2024-01-15T08:00:00Z',
              updateTime: '2024-01-15T08:00:00Z',
              createBy: 1,
              updateBy: 1,
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteMsgTemplate).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { MsgTemplateList } = await import('../MsgTemplateList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgTemplateList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('设备故障通知')).toBeInTheDocument();
      expect(screen.getByText('DEVICE_FAULT')).toBeInTheDocument();
    });
  });

  it('should show create button', async () => {
    const { useMsgTemplates, useDeleteMsgTemplate } = await import('../../../hooks/useMsgTemplates');

    vi.mocked(useMsgTemplates).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteMsgTemplate).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { MsgTemplateList } = await import('../MsgTemplateList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgTemplateList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增模板')).toBeInTheDocument();
    });
  });
});
