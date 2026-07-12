import request from '../lib/request';
import type { Result } from '../lib/request';

export type CategoryType = 'ACCESSORY' | 'DEVICE';

export interface Category {
  id: number;
  name: string;
  code: string | null;
  parentId: number | null;
  categoryType: CategoryType | string;
  createTime: string;
  updateTime: string | null;
}

export interface CreateCategoryRequest {
  name: string;
  categoryType: CategoryType | string;
  code?: string;
  parentId?: number | null;
}

export interface UpdateCategoryRequest {
  name?: string;
  code?: string;
  parentId?: number | null;
  categoryType?: CategoryType | string;
}

export interface CategoryQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  categoryType?: CategoryType | string;
}

export interface CategoryListResult {
  list: Category[];
  total: number;
}

export interface CategoryTreeNode extends Category {
  children?: CategoryTreeNode[];
}

export const CATEGORY_API_ENDPOINTS = {
  list: '/categories',
  tree: '/categories/tree',
  detail: '/categories',
  create: '/categories',
  update: '/categories',
  delete: '/categories',
} as const;

export const categoryApi = {
  getCategories(params?: CategoryQueryParams): Promise<Result<CategoryListResult>> {
    return request.get<CategoryListResult>(CATEGORY_API_ENDPOINTS.list, { params });
  },

  getCategoryTree(categoryType?: CategoryType | string): Promise<Result<Category[]>> {
    return request.get<Category[]>(CATEGORY_API_ENDPOINTS.tree, {
      params: categoryType ? { categoryType } : undefined,
    });
  },

  getCategoryById(id: number): Promise<Result<Category>> {
    return request.get<Category>(`${CATEGORY_API_ENDPOINTS.detail}/${id}`);
  },

  createCategory(data: CreateCategoryRequest): Promise<Result<Category>> {
    return request.post<Category>(CATEGORY_API_ENDPOINTS.create, data);
  },

  updateCategory(id: number, data: UpdateCategoryRequest): Promise<Result<Category>> {
    return request.put<Category>(`${CATEGORY_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteCategory(id: number): Promise<Result<void>> {
    return request.delete<void>(`${CATEGORY_API_ENDPOINTS.delete}/${id}`);
  },
};
