import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useCustomFields', () => ({
  useCustomFields: vi.fn(),
  useDeleteCustomField: vi.fn(),
  useCreateCustomField: vi.fn(),
  useUpdateCustomField: vi.fn(),
  useCustomFieldById: vi.fn(),
}));

describe('CustomFieldList Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render page title', async () => {
    const { useCustomFields, useDeleteCustomField, useCreateCustomField, useUpdateCustomField } = await import('../../../hooks/useCustomFields');
    
    vi.mocked(useCustomFields).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    
    vi.mocked(useDeleteCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFieldList } = await import('../CustomFieldList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFieldList)
      )
    );

    expect(screen.getByText('自定义字段管理')).toBeInTheDocument();
  });

  it('should display loading state', async () => {
    const { useCustomFields, useDeleteCustomField, useCreateCustomField, useUpdateCustomField } = await import('../../../hooks/useCustomFields');
    
    vi.mocked(useCustomFields).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);
    
    vi.mocked(useDeleteCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFieldList } = await import('../CustomFieldList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFieldList)
      )
    );

    expect(screen.getByText('加载中…')).toBeInTheDocument();
  });

  it('should render custom field table with data', async () => {
    const { useCustomFields, useDeleteCustomField, useCreateCustomField, useUpdateCustomField } = await import('../../../hooks/useCustomFields');

    vi.mocked(useCustomFields).mockReturnValue({
      data: {
        data: {
          list: [
            {
              id: 1,
              formId: 1,
              fieldKey: 'name',
              fieldLabel: '名称',
              fieldType: 'input',
              fieldProps: null,
              fieldRules: null,
              fieldSort: 1,
              isRequired: '1',
              isUnique: '0',
              isSearch: '1',
              isEdit: '1',
              isShow: '1',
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

    vi.mocked(useDeleteCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFieldList } = await import('../CustomFieldList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFieldList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('名称')).toBeInTheDocument();
      expect(screen.getByText('name')).toBeInTheDocument();
      expect(screen.getByText('单行输入')).toBeInTheDocument();
    });
  });

  it('should show create button', async () => {
    const { useCustomFields, useDeleteCustomField, useCreateCustomField, useUpdateCustomField } = await import('../../../hooks/useCustomFields');

    vi.mocked(useCustomFields).mockReturnValue({
      data: { data: { list: [], total: 0 } },
      isLoading: false,
      isError: false,
    } as any);
    vi.mocked(useDeleteCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useCreateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);
    vi.mocked(useUpdateCustomField).mockReturnValue({ mutate: vi.fn(), isPending: false } as any);

    const { CustomFieldList } = await import('../CustomFieldList');
    render(
      React.createElement(BrowserRouter, null,
        React.createElement(CustomFieldList)
      )
    );

    await waitFor(() => {
      expect(screen.getByText('新增字段')).toBeInTheDocument();
    });
  });
});
