import { describe, it, expect } from 'vitest';
import type { Accessory, AccessoryCategory, CreateAccessoryRequest, UpdateAccessoryRequest, AccessoryQueryParams } from '../accessory';

describe('Accessory API Types', () => {
  it('should define Accessory interface with required fields', () => {
    const accessory: Accessory = {
      id: '1',
      name: '无线鼠标',
      category: 'mouse',
      brand: 'Logitech',
      model: 'MX Master 3',
      spec: '蓝牙/USB双模',
      stock: 50,
      warningThreshold: 10,
      unit: '个',
      price: 599,
      description: '高端办公鼠标',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z',
    };

    expect(accessory.id).toBe('1');
    expect(accessory.name).toBe('无线鼠标');
    expect(accessory.category).toBe('mouse');
    expect(accessory.stock).toBe(50);
    expect(accessory.warningThreshold).toBe(10);
  });

  it('should define valid accessory categories', () => {
    const categories: AccessoryCategory[] = [
      'mouse',
      'keyboard',
      'charger',
      'cable',
      'bag',
      'stand',
      'headphone',
      'other',
    ];

    expect(categories).toHaveLength(8);
    expect(categories).toContain('mouse');
    expect(categories).toContain('keyboard');
    expect(categories).toContain('charger');
  });

  it('should define CreateAccessoryRequest with required fields only', () => {
    const request: CreateAccessoryRequest = {
      name: '无线鼠标',
      category: 'mouse',
      brand: 'Logitech',
      model: 'MX Master 3',
      spec: '蓝牙/USB双模',
      stock: 50,
      warningThreshold: 10,
      unit: '个',
      price: 599,
      description: '高端办公鼠标',
    };

    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createdAt');
    expect(request).not.toHaveProperty('updatedAt');
  });

  it('should define UpdateAccessoryRequest with partial fields', () => {
    const request: UpdateAccessoryRequest = {
      name: 'Updated Name',
      stock: 100,
    };

    expect(request.name).toBe('Updated Name');
    expect(request.stock).toBe(100);
  });

  it('should define AccessoryQueryParams with pagination and filters', () => {
    const params: AccessoryQueryParams = {
      page: 1,
      pageSize: 20,
      keyword: '鼠标',
      category: 'mouse',
      brand: 'Logitech',
      lowStock: true,
    };

    expect(params.page).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.keyword).toBe('鼠标');
    expect(params.category).toBe('mouse');
    expect(params.lowStock).toBe(true);
  });

  it('should support stock warning calculation', () => {
    const accessory: Accessory = {
      id: '1',
      name: '测试配件',
      category: 'mouse',
      brand: 'Test',
      model: 'Test',
      spec: '',
      stock: 5,
      warningThreshold: 10,
      unit: '个',
      price: 100,
      description: '',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    const isLowStock = accessory.stock < accessory.warningThreshold;
    expect(isLowStock).toBe(true);
  });
});

describe('Accessory API Service', () => {
  it('should export accessoryApi with CRUD methods', async () => {
    const { accessoryApi } = await import('../accessory');

    expect(accessoryApi).toBeDefined();
    expect(typeof accessoryApi.getAccessories).toBe('function');
    expect(typeof accessoryApi.getAccessoryById).toBe('function');
    expect(typeof accessoryApi.createAccessory).toBe('function');
    expect(typeof accessoryApi.updateAccessory).toBe('function');
    expect(typeof accessoryApi.deleteAccessory).toBe('function');
    expect(typeof accessoryApi.adjustStock).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { ACCESSORY_API_ENDPOINTS } = await import('../accessory');

    expect(ACCESSORY_API_ENDPOINTS.list).toBe('/accessories');
    expect(ACCESSORY_API_ENDPOINTS.detail).toBe('/accessories');
    expect(ACCESSORY_API_ENDPOINTS.create).toBe('/accessories');
    expect(ACCESSORY_API_ENDPOINTS.update).toBe('/accessories');
    expect(ACCESSORY_API_ENDPOINTS.delete).toBe('/accessories');
    expect(ACCESSORY_API_ENDPOINTS.adjustStock).toBe('/accessories');
  });
});