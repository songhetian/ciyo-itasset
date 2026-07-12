import { describe, it, expect } from 'vitest';
import type { Stocktake, StocktakeStatus, StocktakeItem, StocktakeItemStatus, CreateStocktakeRequest, UpdateStocktakeRequest, StocktakeQueryParams } from '../stocktake';

describe('Stocktake API Types', () => {
  it('should define Stocktake interface with required fields', () => {
    const stocktake: Stocktake = {
      id: 1,
      name: '技术部2024年Q3盘点',
      deptId: 2,
      deptName: '技术部',
      categoryId: 5,
      status: 'pending',
      managerId: 10,
      managerName: '李四',
      startDate: '2024-07-01',
      endDate: '2024-07-07',
      items: [],
      createdAt: '2024-06-25T08:00:00Z',
      updatedAt: '2024-06-25T08:00:00Z',
    };

    expect(stocktake.id).toBe(1);
    expect(stocktake.name).toBe('技术部2024年Q3盘点');
    expect(stocktake.status).toBe('pending');
  });

  it('should allow null optional fields and undefined items', () => {
    const stocktake: Stocktake = {
      id: 2,
      name: '市场部盘点',
      deptId: null,
      deptName: null,
      categoryId: null,
      status: 'completed',
      managerId: null,
      managerName: null,
      startDate: null,
      endDate: null,
      createdAt: '2024-06-25T08:00:00Z',
      updatedAt: '2024-06-28T08:00:00Z',
    };

    expect(stocktake.deptId).toBeNull();
    expect(stocktake.managerId).toBeNull();
    expect(stocktake.items).toBeUndefined();
  });

  it('should define valid StocktakeStatus values', () => {
    const statuses: StocktakeStatus[] = ['pending', 'in_progress', 'completed', 'closed'];

    expect(statuses).toHaveLength(4);
    expect(statuses).toContain('pending');
    expect(statuses).toContain('in_progress');
    expect(statuses).toContain('completed');
    expect(statuses).toContain('closed');
  });

  it('should define valid StocktakeItemStatus values', () => {
    const itemStatuses: StocktakeItemStatus[] = ['normal', 'shortage', 'surplus', 'unscanned'];

    expect(itemStatuses).toHaveLength(4);
    expect(itemStatuses).toContain('normal');
    expect(itemStatuses).toContain('shortage');
    expect(itemStatuses).toContain('surplus');
    expect(itemStatuses).toContain('unscanned');
  });

  it('should define StocktakeItem interface with required fields', () => {
    const item: StocktakeItem = {
      id: 1,
      stocktakeId: 1,
      assetId: 10,
      deviceNo: 'IT-2024-001',
      deviceName: 'MacBook Pro 16',
      status: 'normal',
      scannedBy: 5,
      scannedAt: '2024-07-01T09:00:00Z',
    };

    expect(item.id).toBe(1);
    expect(item.stocktakeId).toBe(1);
    expect(item.status).toBe('normal');
  });

  it('should allow null in StocktakeItem optional fields', () => {
    const item: StocktakeItem = {
      id: 2,
      stocktakeId: 1,
      assetId: 20,
      deviceNo: null,
      deviceName: null,
      status: 'unscanned',
      scannedBy: null,
      scannedAt: null,
    };

    expect(item.deviceNo).toBeNull();
    expect(item.scannedBy).toBeNull();
  });

  it('should define CreateStocktakeRequest with required fields', () => {
    const request: CreateStocktakeRequest = {
      name: '技术部2024年Q3盘点',
      deptId: 2,
      managerId: 10,
      startDate: '2024-07-01',
    };

    expect(request.name).toBe('技术部2024年Q3盘点');
    expect(request.deptId).toBe(2);
    expect(request.managerId).toBe(10);
    expect(request.startDate).toBe('2024-07-01');
    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createdAt');
  });

  it('should allow CreateStocktakeRequest with optional fields', () => {
    const request: CreateStocktakeRequest = {
      name: '技术部2024年Q3盘点',
      deptId: 2,
      managerId: 10,
      startDate: '2024-07-01',
      categoryId: 5,
      endDate: '2024-07-07',
    };

    expect(request.categoryId).toBe(5);
    expect(request.endDate).toBe('2024-07-07');
  });

  it('should define UpdateStocktakeRequest as partial of CreateStocktakeRequest', () => {
    const request: UpdateStocktakeRequest = {
      status: 'in_progress',
      endDate: '2024-07-10',
    };

    expect(request.status).toBe('in_progress');
  });

  it('should define StocktakeQueryParams with pagination and filters', () => {
    const params: StocktakeQueryParams = {
      pageNum: 1,
      pageSize: 20,
      deptId: 2,
      status: 'pending',
    };

    expect(params.pageNum).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.deptId).toBe(2);
    expect(params.status).toBe('pending');
  });
});

describe('Stocktake API Service', () => {
  it('should export stocktakeApi with CRUD and workflow methods', async () => {
    const { stocktakeApi } = await import('../stocktake');

    expect(stocktakeApi).toBeDefined();
    expect(typeof stocktakeApi.getStocktakes).toBe('function');
    expect(typeof stocktakeApi.getStocktakeById).toBe('function');
    expect(typeof stocktakeApi.createStocktake).toBe('function');
    expect(typeof stocktakeApi.updateStocktake).toBe('function');
    expect(typeof stocktakeApi.scanDevice).toBe('function');
    expect(typeof stocktakeApi.closeStocktake).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { STOCKTAKE_API_ENDPOINTS } = await import('../stocktake');

    expect(STOCKTAKE_API_ENDPOINTS.list).toBe('/stocktakes');
    expect(STOCKTAKE_API_ENDPOINTS.detail).toBe('/stocktakes');
    expect(STOCKTAKE_API_ENDPOINTS.create).toBe('/stocktakes');
    expect(STOCKTAKE_API_ENDPOINTS.update).toBe('/stocktakes');
    expect(STOCKTAKE_API_ENDPOINTS.scan).toBe('/stocktakes');
    expect(STOCKTAKE_API_ENDPOINTS.close).toBe('/stocktakes');
  });
});
