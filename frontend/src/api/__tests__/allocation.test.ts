import { describe, it, expect } from 'vitest';
import type { Allocation, AssetType, OwnerType, AllocationStatus, CreateAllocationRequest, UpdateAllocationRequest, AllocationQueryParams } from '../allocation';

describe('Allocation API Types', () => {
  it('should define Allocation interface with required fields', () => {
    const allocation: Allocation = {
      id: 1,
      assetId: 10,
      assetType: 'device',
      ownerId: 5,
      ownerType: 'user',
      quantity: 1,
      allocationDate: '2024-06-01',
      expectedReturnDate: '2025-06-01',
      returnDate: null,
      status: 'active',
      note: '开发用设备分配',
      createdAt: '2024-06-01T08:00:00Z',
      updatedAt: '2024-06-01T08:00:00Z',
    };

    expect(allocation.id).toBe(1);
    expect(allocation.assetId).toBe(10);
    expect(allocation.assetType).toBe('device');
    expect(allocation.status).toBe('active');
  });

  it('should allow null optional fields', () => {
    const allocation: Allocation = {
      id: 2,
      assetId: 20,
      assetType: 'accessory',
      ownerId: null,
      ownerType: 'location',
      quantity: 5,
      allocationDate: '2024-06-01',
      expectedReturnDate: null,
      returnDate: null,
      status: 'reserved',
      note: null,
      createdAt: '2024-06-01T08:00:00Z',
      updatedAt: null,
    };

    expect(allocation.ownerId).toBeNull();
    expect(allocation.expectedReturnDate).toBeNull();
    expect(allocation.note).toBeNull();
    expect(allocation.updatedAt).toBeNull();
  });

  it('should define valid AssetType values', () => {
    const assetTypes: AssetType[] = ['device', 'accessory'];

    expect(assetTypes).toHaveLength(2);
    expect(assetTypes).toContain('device');
    expect(assetTypes).toContain('accessory');
  });

  it('should define valid OwnerType values', () => {
    const ownerTypes: OwnerType[] = ['user', 'location', 'asset'];

    expect(ownerTypes).toHaveLength(3);
    expect(ownerTypes).toContain('user');
    expect(ownerTypes).toContain('location');
    expect(ownerTypes).toContain('asset');
  });

  it('should define valid AllocationStatus values', () => {
    const statuses: AllocationStatus[] = ['reserved', 'active', 'returned'];

    expect(statuses).toHaveLength(3);
    expect(statuses).toContain('reserved');
    expect(statuses).toContain('active');
    expect(statuses).toContain('returned');
  });

  it('should define CreateAllocationRequest with required fields only', () => {
    const request: CreateAllocationRequest = {
      assetId: 10,
      assetType: 'device',
    };

    expect(request.assetId).toBe(10);
    expect(request.assetType).toBe('device');
    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createdAt');
  });

  it('should allow CreateAllocationRequest with optional fields', () => {
    const request: CreateAllocationRequest = {
      assetId: 10,
      assetType: 'accessory',
      ownerId: 5,
      ownerType: 'user',
      quantity: 3,
      expectedReturnDate: '2025-06-01',
      status: 'reserved',
      note: '配件申领',
    };

    expect(request.ownerId).toBe(5);
    expect(request.quantity).toBe(3);
    expect(request.note).toBe('配件申领');
  });

  it('should define UpdateAllocationRequest as partial of CreateAllocationRequest', () => {
    const request: UpdateAllocationRequest = {
      status: 'returned',
      returnDate: '2024-12-01',
    };

    expect(request.status).toBe('returned');
    expect(request.returnDate).toBe('2024-12-01');
  });

  it('should define AllocationQueryParams with pagination and filters', () => {
    const params: AllocationQueryParams = {
      pageNum: 1,
      pageSize: 20,
      assetType: 'device',
      status: 'active',
      ownerId: 5,
    };

    expect(params.pageNum).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.assetType).toBe('device');
    expect(params.status).toBe('active');
    expect(params.ownerId).toBe(5);
  });
});

describe('Allocation API Service', () => {
  it('should export allocationApi with CRUD methods', async () => {
    const { allocationApi } = await import('../allocation');

    expect(allocationApi).toBeDefined();
    expect(typeof allocationApi.getAllocations).toBe('function');
    expect(typeof allocationApi.getAllocationById).toBe('function');
    expect(typeof allocationApi.createAllocation).toBe('function');
    expect(typeof allocationApi.updateAllocation).toBe('function');
    expect(typeof allocationApi.returnAllocation).toBe('function');
    expect(typeof allocationApi.deleteAllocation).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { ALLOCATION_API_ENDPOINTS } = await import('../allocation');

    expect(ALLOCATION_API_ENDPOINTS.list).toBe('/allocations');
    expect(ALLOCATION_API_ENDPOINTS.detail).toBe('/allocations');
    expect(ALLOCATION_API_ENDPOINTS.create).toBe('/allocations');
    expect(ALLOCATION_API_ENDPOINTS.update).toBe('/allocations');
    expect(ALLOCATION_API_ENDPOINTS.return).toBe('/allocations');
    expect(ALLOCATION_API_ENDPOINTS.delete).toBe('/allocations');
  });
});
