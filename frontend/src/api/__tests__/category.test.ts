import { describe, it, expect } from 'vitest';
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  CategoryQueryParams,
  CategoryType,
} from '../category';

describe('Category API Types', () => {
  it('should define Category interface with tree structure fields', () => {
    const category: Category = {
      id: 1,
      name: '配件分类',
      code: 'ACC',
      parentId: null,
      categoryType: 'ACCESSORY',
      createTime: '2024-01-15T08:00:00Z',
      updateTime: null,
    };

    expect(category.id).toBe(1);
    expect(category.name).toBe('配件分类');
    expect(category.code).toBe('ACC');
    expect(category.parentId).toBeNull();
    expect(category.categoryType).toBe('ACCESSORY');
  });

  it('should support sub-category with parentId', () => {
    const category: Category = {
      id: 2,
      name: '硬件',
      code: 'HARDWARE',
      parentId: 1,
      categoryType: 'ACCESSORY',
      createTime: '2024-01-15T08:00:00Z',
      updateTime: '2024-01-16T08:00:00Z',
    };

    expect(category.parentId).toBe(1);
    expect(category.updateTime).not.toBeNull();
  });

  it('should allow null code', () => {
    const category: Category = {
      id: 3,
      name: '测试分类',
      code: null,
      parentId: null,
      categoryType: 'DEVICE',
      createTime: '2024-01-15T08:00:00Z',
      updateTime: null,
    };

    expect(category.code).toBeNull();
  });

  it('should define CreateCategoryRequest with required fields', () => {
    const request: CreateCategoryRequest = {
      name: '新分类',
      categoryType: 'ACCESSORY',
      code: 'NEW',
      parentId: 1,
    };

    expect(request.name).toBe('新分类');
    expect(request.categoryType).toBe('ACCESSORY');
    expect(request).not.toHaveProperty('id');
  });

  it('should allow CreateCategoryRequest without optional fields', () => {
    const request: CreateCategoryRequest = {
      name: '根分类',
      categoryType: 'DEVICE',
    };

    expect(request.code).toBeUndefined();
    expect(request.parentId).toBeUndefined();
  });

  it('should define UpdateCategoryRequest with partial fields', () => {
    const request: UpdateCategoryRequest = {
      name: '更新后名称',
    };

    expect(request.name).toBe('更新后名称');
    expect(request.categoryType).toBeUndefined();
  });

  it('should define CategoryQueryParams with categoryType and keyword', () => {
    const params: CategoryQueryParams = {
      pageNum: 1,
      pageSize: 20,
      categoryType: 'ACCESSORY',
      keyword: '硬件',
    };

    expect(params.categoryType).toBe('ACCESSORY');
    expect(params.keyword).toBe('硬件');
  });

  it('should define CategoryType union type', () => {
    const type1: CategoryType = 'ACCESSORY';
    const type2: CategoryType = 'DEVICE';

    expect(type1).toBe('ACCESSORY');
    expect(type2).toBe('DEVICE');
  });
});

describe('Category API Service', () => {
  it('should export categoryApi with CRUD + tree methods', async () => {
    const { categoryApi } = await import('../category');

    expect(categoryApi).toBeDefined();
    expect(typeof categoryApi.getCategories).toBe('function');
    expect(typeof categoryApi.getCategoryTree).toBe('function');
    expect(typeof categoryApi.getCategoryById).toBe('function');
    expect(typeof categoryApi.createCategory).toBe('function');
    expect(typeof categoryApi.updateCategory).toBe('function');
    expect(typeof categoryApi.deleteCategory).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { CATEGORY_API_ENDPOINTS } = await import('../category');

    expect(CATEGORY_API_ENDPOINTS.list).toBe('/categories');
    expect(CATEGORY_API_ENDPOINTS.tree).toBe('/categories/tree');
    expect(CATEGORY_API_ENDPOINTS.detail).toBe('/categories');
    expect(CATEGORY_API_ENDPOINTS.create).toBe('/categories');
    expect(CATEGORY_API_ENDPOINTS.update).toBe('/categories');
    expect(CATEGORY_API_ENDPOINTS.delete).toBe('/categories');
  });
});
