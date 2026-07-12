import { describe, it, expect } from 'vitest';
import type { Model, ModelAccessory, CreateModelRequest, UpdateModelRequest, ModelQueryParams } from '../model';

describe('Model API Types', () => {
  it('should define Model interface with required fields', () => {
    const model: Model = {
      id: 1,
      name: 'MacBook Pro 16-inch',
      modelNumber: 'A2991',
      categoryId: 5,
      accessories: [
        {
          accessoryId: 10,
          quantity: 2,
          accessory: {
            id: 10,
            name: '内存条 DDR5 16GB',
            assetNumber: 'ACC-001',
            specifications: 'DDR5 16GB 4800MHz',
          },
        },
      ],
      createTime: '2024-01-15T08:00:00Z',
      updateTime: '2024-01-15T08:00:00Z',
      createBy: 1,
      updateBy: 1,
    };

    expect(model.id).toBe(1);
    expect(model.name).toBe('MacBook Pro 16-inch');
    expect(model.modelNumber).toBe('A2991');
    expect(model.categoryId).toBe(5);
  });

  it('should allow null optional fields and empty accessories', () => {
    const model: Model = {
      id: 2,
      name: 'ThinkPad X1 Carbon',
      modelNumber: null,
      categoryId: 6,
      accessories: [],
      createTime: '2024-01-15T08:00:00Z',
      updateTime: null,
      createBy: null,
      updateBy: null,
    };

    expect(model.modelNumber).toBeNull();
    expect(model.accessories).toHaveLength(0);
    expect(model.createBy).toBeNull();
    expect(model.updateTime).toBeNull();
  });

  it('should define ModelAccessory interface with required fields', () => {
    const accessory: ModelAccessory = {
      accessoryId: 10,
      quantity: 4,
      accessory: {
        id: 10,
        name: '内存条 DDR5 16GB',
        assetNumber: 'ACC-001',
        specifications: null,
      },
    };

    expect(accessory.accessoryId).toBe(10);
    expect(accessory.quantity).toBe(4);
    expect(accessory.accessory.name).toBe('内存条 DDR5 16GB');
  });

  it('should define CreateModelRequest with required categoryId', () => {
    const request: CreateModelRequest = {
      categoryId: 5,
    };

    expect(request.categoryId).toBe(5);
    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createTime');
  });

  it('should allow CreateModelRequest with optional fields', () => {
    const request: CreateModelRequest = {
      name: 'MacBook Pro 16-inch',
      modelNumber: 'A2991',
      categoryId: 5,
      accessories: [
        { accessoryId: 10, quantity: 2 },
        { accessoryId: 11, quantity: 1 },
      ],
    };

    expect(request.name).toBe('MacBook Pro 16-inch');
    expect(request.modelNumber).toBe('A2991');
    expect(request.accessories).toHaveLength(2);
  });

  it('should define UpdateModelRequest as partial of CreateModelRequest', () => {
    const request: UpdateModelRequest = {
      name: 'Updated Model Name',
      categoryId: 10,
    };

    expect(request.name).toBe('Updated Model Name');
  });

  it('should define ModelQueryParams with pagination and filters', () => {
    const params: ModelQueryParams = {
      pageNum: 1,
      pageSize: 20,
      keyword: 'MacBook',
      categoryId: 5,
    };

    expect(params.pageNum).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.keyword).toBe('MacBook');
    expect(params.categoryId).toBe(5);
  });
});

describe('Model API Service', () => {
  it('should export modelApi with CRUD methods', async () => {
    const { modelApi } = await import('../model');

    expect(modelApi).toBeDefined();
    expect(typeof modelApi.getModels).toBe('function');
    expect(typeof modelApi.getModelById).toBe('function');
    expect(typeof modelApi.createModel).toBe('function');
    expect(typeof modelApi.updateModel).toBe('function');
    expect(typeof modelApi.deleteModel).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { MODEL_API_ENDPOINTS } = await import('../model');

    expect(MODEL_API_ENDPOINTS.list).toBe('/models');
    expect(MODEL_API_ENDPOINTS.detail).toBe('/models');
    expect(MODEL_API_ENDPOINTS.create).toBe('/models');
    expect(MODEL_API_ENDPOINTS.update).toBe('/models');
    expect(MODEL_API_ENDPOINTS.delete).toBe('/models');
  });
});
