import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useMsgs', () => ({
  useMsgs: vi.fn(),
  useDeleteMsg: vi.fn(),
  useCreateMsg: vi.fn(),
  useUpdateMsg: vi.fn(),
  useMsgById: vi.fn(),
}));

describe('MsgList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useMsgs } = await import('../../../hooks/useMsgs');
    vi.mocked(useMsgs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { MsgList } = await import('../MsgList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgList)
      )
    );

    expect(screen.getByText('消息列表')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useMsgs } = await import('../../../hooks/useMsgs');
    vi.mocked(useMsgs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { MsgList } = await import('../MsgList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render msg table with data', async () => {
    const { useMsgs, useDeleteMsg } = await import('../../../hooks/useMsgs');

    vi.mocked(useMsgs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              msgId: 'MSG001',
              title: '设备故障通知',
              content: '您的设备发生故障',
              msgParams: '{"deviceName":"测试设备"}',
              receiver: 'test@example.com',
              result: null,
              sendNum: 1,
              type: '2',
              sendStatus: '1',
              sendTime: '2024-01-15T08:00:00Z',
              remark: null,
              createTime: '2024-01-15T08:00:00Z',
              createBy: 1,
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(useDeleteMsg).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { MsgList } = await import('../MsgList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('设备故障通知')).toBeInTheDocument();
      expect(screen.getByText('MSG001')).toBeInTheDocument();
    });
  });

  it('should show filter selects', async () => {
    const { useMsgs, useDeleteMsg } = await import('../../../hooks/useMsgs');

    vi.mocked(useMsgs).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteMsg).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { MsgList } = await import('../MsgList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(MsgList)
      )
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('消息类型')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('发送状态')).toBeInTheDocument();
    });
  });
});
