import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MenuList from '../MenuList';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useMenus', () => ({
  useMenuTree: () => ({
    data: {
      code: 200,
      msg: 'success',
      data: [
        {
          id: 1,
          menuName: '系统管理',
          parentId: 0,
          orderNum: 1,
          path: 'system',
          component: 'Layout',
          query: '',
          isFrame: '1',
          isCache: '0',
          menuType: 'M',
          visible: '0',
          status: '0',
          perms: '',
          icon: 'setting',
          remark: '',
          createTime: '2024-01-01',
          updateTime: '2024-01-01',
          children: [
            {
              id: 2,
              menuName: '用户管理',
              parentId: 1,
              orderNum: 1,
              path: 'user',
              component: 'system/user/index',
              query: '',
              isFrame: '1',
              isCache: '0',
              menuType: 'C',
              visible: '0',
              status: '0',
              perms: 'system:user:list',
              icon: 'user',
              remark: '',
              createTime: '2024-01-01',
              updateTime: '2024-01-01',
              children: [],
            },
          ],
        },
      ],
    },
    isLoading: false,
  }),
  useCreateMenu: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUpdateMenu: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeleteMenu: () => ({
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

describe('MenuList Page', () => {
  it('should render page title', () => {
    renderWithQueryClient(<MenuList />);
    expect(screen.getByText('菜单管理')).toBeInTheDocument();
  });

  it('should render add menu button', () => {
    renderWithQueryClient(<MenuList />);
    expect(screen.getByText('新增菜单')).toBeInTheDocument();
  });

  it('should render menu tree container', () => {
    renderWithQueryClient(<MenuList />);
    const treeElement = document.querySelector('.arco-tree');
    expect(treeElement).toBeInTheDocument();
  });

  it('should open create modal when add button clicked', async () => {
    renderWithQueryClient(<MenuList />);
    fireEvent.click(screen.getByText('新增菜单'));
    await waitFor(() => {
      expect(screen.getByText('菜单类型')).toBeInTheDocument();
    });
  });
});
