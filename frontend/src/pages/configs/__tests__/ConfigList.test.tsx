import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useConfigs', () => ({
  useConfigs: vi.fn(),
  useDeleteConfig: vi.fn(),
  useCreateConfig: vi.fn(),
  useUpdateConfig: vi.fn(),
  useConfigById: vi.fn(),
}));

describe('ConfigList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  async function setupMocks() {
    const { useCreateConfig, useUpdateConfig, useDeleteConfig } = await import('../../../hooks/useConfigs');
    vi.mocked(useCreateConfig).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateConfig).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useDeleteConfig).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
  }

  it('should render page title', async () => {
    await setupMocks();
    const { useConfigs } = await import('../../../hooks/useConfigs');
    vi.mocked(useConfigs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { ConfigList } = await import('../ConfigList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ConfigList)
      )
    );

    expect(screen.getByText('参数配置')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    await setupMocks();
    const { useConfigs } = await import('../../../hooks/useConfigs');
    vi.mocked(useConfigs).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    const { ConfigList } = await import('../ConfigList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ConfigList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render config table with data', async () => {
    await setupMocks();
    const { useConfigs } = await import('../../../hooks/useConfigs');

    vi.mocked(useConfigs).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              configName: '系统标题',
              configKey: 'sys.title',
              configValue: 'CIYO资产管理系统',
              configType: 'Y',
              createTime: '2024-01-15T08:00:00Z',
              updateTime: null,
              createBy: 1,
              updateBy: null,
              remark: '系统显示标题',
            },
          ],
          total: 1,
        },
      },
      isLoading: false,
      isError: false,
    } as any);

    const { ConfigList } = await import('../ConfigList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ConfigList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('系统标题')).toBeInTheDocument();
      expect(screen.getByText('sys.title')).toBeInTheDocument();
    });
  });

  it('should show create button', async () => {
    await setupMocks();
    const { useConfigs } = await import('../../../hooks/useConfigs');

    vi.mocked(useConfigs).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);

    const { ConfigList } = await import('../ConfigList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ConfigList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增')).toBeInTheDocument();
    });
  });

  it('should render search inputs', async () => {
    await setupMocks();
    const { useConfigs } = await import('../../../hooks/useConfigs');

    vi.mocked(useConfigs).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);

    const { ConfigList } = await import('../ConfigList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(ConfigList)
      )
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('参数名称')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('参数键名')).toBeInTheDocument();
    });
  });
});
