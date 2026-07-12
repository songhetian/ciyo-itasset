import { describe, it, expect } from 'vitest';
import type { Brand, CreateBrandRequest, UpdateBrandRequest, BrandQueryParams } from '../brand';

describe('Brand API Types', () => {
  it('should define Brand interface with required fields', () => {
    const brand: Brand = {
      id: 1,
      name: '华为',
      description: '华为技术有限公司',
      createTime: '2024-01-15T08:00:00Z',
      updateTime: '2024-01-15T08:00:00Z',
      createBy: 1,
      updateBy: 1,
    };

    expect(brand.id).toBe(1);
    expect(brand.name).toBe('华为');
    expect(brand.description).toBe('华为技术有限公司');
    expect(brand.createBy).toBe(1);
  });

  it('should allow null description', () => {
    const brand: Brand = {
      id: 1,
      name: '测试品牌',
      description: null,
      createTime: '2024-01-15T08:00:00Z',
      updateTime: null,
      createBy: 1,
      updateBy: null,
    };

    expect(brand.description).toBeNull();
    expect(brand.updateTime).toBeNull();
  });

  it('should define CreateBrandRequest with required name', () => {
    const request: CreateBrandRequest = {
      name: '小米',
      description: '小米科技',
    };

    expect(request.name).toBe('小米');
    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createTime');
  });

  it('should allow CreateBrandRequest without description', () => {
    const request: CreateBrandRequest = {
      name: '品牌A',
    };

    expect(request.name).toBe('品牌A');
    expect(request.description).toBeUndefined();
  });

  it('should define UpdateBrandRequest with partial fields', () => {
    const request: UpdateBrandRequest = {
      name: 'Updated Name',
    };

    expect(request.name).toBe('Updated Name');
  });

  it('should define BrandQueryParams with pagination and keyword', () => {
    const params: BrandQueryParams = {
      pageNum: 1,
      pageSize: 20,
      keyword: '华',
    };

    expect(params.pageNum).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.keyword).toBe('华');
  });
});

describe('Brand API Service', () => {
  it('should export brandApi with CRUD methods', async () => {
    const { brandApi } = await import('../brand');

    expect(brandApi).toBeDefined();
    expect(typeof brandApi.getBrands).toBe('function');
    expect(typeof brandApi.getBrandById).toBe('function');
    expect(typeof brandApi.createBrand).toBe('function');
    expect(typeof brandApi.updateBrand).toBe('function');
    expect(typeof brandApi.deleteBrand).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { BRAND_API_ENDPOINTS } = await import('../brand');

    expect(BRAND_API_ENDPOINTS.list).toBe('/brands');
    expect(BRAND_API_ENDPOINTS.detail).toBe('/brands');
    expect(BRAND_API_ENDPOINTS.create).toBe('/brands');
    expect(BRAND_API_ENDPOINTS.update).toBe('/brands');
    expect(BRAND_API_ENDPOINTS.delete).toBe('/brands');
  });
});
