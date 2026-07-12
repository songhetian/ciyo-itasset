import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useCustomForms', () => ({
  useCustomForms: vi.fn(),
  useDeleteCustomForm: vi.fn(),
  useCreateCustomForm: vi.fn(),
  useUpdateCustomForm: vi.fn(),
  useCustomFormById: vi.fn(),
}));

describe('CustomFormList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useCustomForms, useDeleteCustomForm, useCreateCustomForm, useUpdateCustomForm } = await import('../../../hooks/useCustomForms');
    
    vi.mocked(useCustomForms).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    
    vi.mocked(useDeleteCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFormList } = await import('../CustomFormList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFormList)
      )
    );

    expect(screen.getByText('自定义表单管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useCustomForms, useDeleteCustomForm, useCreateCustomForm, useUpdateCustomForm } = await import('../../../hooks/useCustomForms');
    
    vi.mocked(useCustomForms).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    
    vi.mocked(useDeleteCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFormList } = await import('../CustomFormList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFormList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render custom form table with data', async () => {
    const { useCustomForms, useDeleteCustomForm, useCreateCustomForm, useUpdateCustomForm } = await import('../../../hooks/useCustomForms');

    vi.mocked(useCustomForms).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              formName: '设备表单',
              formCode: 'device_form',
              formType: 'device',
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

    vi.mocked(useDeleteCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFormList } = await import('../CustomFormList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFormList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('设备表单')).toBeInTheDocument();
      expect(screen.getByText('device_form')).toBeInTheDocument();
      expect(screen.getByText('设备')).toBeInTheDocument();
    });
  });

  it('should show create button', async () => {
    const { useCustomForms, useDeleteCustomForm, useCreateCustomForm, useUpdateCustomForm } = await import('../../../hooks/useCustomForms');

    vi.mocked(useCustomForms).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomForm).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFormList } = await import('../CustomFormList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFormList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增表单')).toBeInTheDocument();
    });
  });
});
