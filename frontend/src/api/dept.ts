import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Dept {
  id: number;
  parentId: number;
  ancestors: string;
  deptName: string;
  orderNum: number;
  leader: string | null;
  phone: string | null;
  email: string | null;
  status: string;
  createTime: string | null;
  children?: Dept[];
}

export interface CreateDeptRequest {
  parentId?: number;
  deptName: string;
  orderNum?: number;
  leader?: string | null;
  phone?: string | null;
  email?: string | null;
  status?: string;
}

export type UpdateDeptRequest = Partial<CreateDeptRequest>;

export const DEPT_API_ENDPOINTS = {
  tree: '/depts',
  detail: '/depts',
  create: '/depts',
  update: '/depts',
  delete: '/depts',
} as const;

export const deptApi = {
  getTree(): Promise<Result<Dept[]>> {
    return request.get<Dept[]>(DEPT_API_ENDPOINTS.tree);
  },

  getById(id: number): Promise<Result<Dept>> {
    return request.get<Dept>(`${DEPT_API_ENDPOINTS.detail}/${id}`);
  },

  create(data: CreateDeptRequest): Promise<Result<Dept>> {
    return request.post<Dept>(DEPT_API_ENDPOINTS.create, data);
  },

  update(id: number, data: UpdateDeptRequest): Promise<Result<Dept>> {
    return request.put<Dept>(`${DEPT_API_ENDPOINTS.update}/${id}`, data);
  },

  remove(id: number): Promise<Result<void>> {
    return request.delete<void>(`${DEPT_API_ENDPOINTS.delete}/${id}`);
  },
};

export default deptApi;
