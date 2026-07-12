import request from '../lib/request';
import type { Result, PageResult } from '../lib/request';

export interface Menu {
  id: number;
  menuName: string;
  parentId: number;
  orderNum: number;
  path: string;
  component: string;
  query: string;
  isFrame: string;
  isCache: string;
  menuType: 'M' | 'C' | 'F';
  visible: string;
  status: string;
  perms: string;
  icon: string;
  remark: string | null;
  children?: Menu[];
}

export interface CreateMenuInput {
  menuName: string;
  parentId?: number;
  orderNum?: number;
  path?: string;
  component?: string;
  query?: string;
  isFrame?: string;
  isCache?: string;
  menuType: 'M' | 'C' | 'F';
  visible?: string;
  status?: string;
  perms?: string;
  icon?: string;
  remark?: string;
}

export const menuApi = {
  getTree(): Promise<Result<Menu[]>> {
    return request.get<Menu[]>('/menus/tree');
  },

  getList(params?: { pageNum?: number; pageSize?: number; status?: string }): Promise<Result<PageResult<Menu>>> {
    return request.get<PageResult<Menu>>('/menus', { params });
  },

  create(data: CreateMenuInput): Promise<Result<Menu>> {
    return request.post<Menu>('/menus', data);
  },

  update(id: number, data: Partial<CreateMenuInput>): Promise<Result<Menu>> {
    return request.put<Menu>(`/menus/${id}`, data);
  },

  remove(id: number): Promise<Result<null>> {
    return request.delete(`/menus/${id}`);
  },
};

export default menuApi;
