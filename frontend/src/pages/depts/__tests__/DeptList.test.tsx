import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DeptList } from '../DeptList';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useDepts', () => ({
  useDeptTree: () => ({
    data: {
      code: 200,
      msg: 'success',
      data: [
        {
          id: 1,
          parentId: 0,
          ancestors: '0',
          deptName: '总公司',
          orderNum: 0,
          leader: '张总',
          phone: '13800138000',
          email: 'ceo@example.com',
          status: '0',
          createTime: '2024-01-01',
          children: [
            {
              id: 2,
              parentId: 1,
              ancestors: '0,1',
              deptName: '技术部',
              orderNum: 0,
              leader: '李经理',
              phone: '13800138001',
              email: 'tech@example.com',
              status: '0',
              createTime: '2024-01-02',
            },
          ],
        },
      ],
    },
    isLoading: false,
  }),
  useCreateDept: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUpdateDept: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeleteDept: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}><BrowserRouter>{ui}</BrowserRouter></QueryClientProvider>
  );
}

describe('DeptList Page', () => {
  it('should render page title', () => {
    renderWithQueryClient(<DeptList />);
    expect(screen.getByText('部门管理')).toBeInTheDocument();
  });

  it('should render add root dept button', () => {
    renderWithQueryClient(<DeptList />);
    expect(screen.getByText('新增根部门')).toBeInTheDocument();
  });

  it('should render dept tree container', () => {
    renderWithQueryClient(<DeptList />);
    const treeElement = document.querySelector('.arco-tree');
    expect(treeElement).toBeInTheDocument();
  });
});
