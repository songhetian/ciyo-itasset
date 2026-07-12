import { describe, it, expect } from 'vitest';
import type { Device, DeviceStatus, CreateDeviceRequest, UpdateDeviceRequest, DeviceQueryParams } from '../device';

describe('Device API Types', () => {
  it('should define Device interface with required fields', () => {
    const device: Device = {
      id: '1',
      name: 'MacBook Pro 16',
      assetNo: 'IT-2024-001',
      category: '笔记本电脑',
      brand: 'Apple',
      model: 'MacBook Pro 16-inch M3',
      serialNumber: 'SN123456789',
      status: 'in_use',
      department: '技术部',
      owner: '张三',
      purchaseDate: '2024-01-15',
      warrantyExpireDate: '2027-01-15',
      price: 19999,
      location: 'A座301',
      description: '开发用笔记本',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z',
    };

    expect(device.id).toBe('1');
    expect(device.name).toBe('MacBook Pro 16');
    expect(device.assetNo).toBe('IT-2024-001');
    expect(device.status).toBe('in_use');
  });

  it('should define valid device statuses', () => {
    const statuses: DeviceStatus[] = [
      'in_use',
      'idle',
      'maintenance',
      'scrapped',
      'lent',
    ];

    expect(statuses).toHaveLength(5);
    expect(statuses).toContain('in_use');
    expect(statuses).toContain('idle');
    expect(statuses).toContain('maintenance');
    expect(statuses).toContain('scrapped');
    expect(statuses).toContain('lent');
  });

  it('should define CreateDeviceRequest with required fields only', () => {
    const request: CreateDeviceRequest = {
      name: 'MacBook Pro 16',
      assetNo: 'IT-2024-001',
      category: '笔记本电脑',
      brand: 'Apple',
      model: 'MacBook Pro 16-inch M3',
      serialNumber: 'SN123456789',
      status: 'in_use',
      department: '技术部',
      owner: '张三',
      purchaseDate: '2024-01-15',
      warrantyExpireDate: '2027-01-15',
      price: 19999,
      location: 'A座301',
      description: '开发用笔记本',
    };

    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createdAt');
    expect(request).not.toHaveProperty('updatedAt');
  });

  it('should define UpdateDeviceRequest with partial fields', () => {
    const request: UpdateDeviceRequest = {
      name: 'Updated Name',
      status: 'maintenance',
    };

    expect(request.name).toBe('Updated Name');
    expect(request.status).toBe('maintenance');
  });

  it('should define DeviceQueryParams with pagination and filters', () => {
    const params: DeviceQueryParams = {
      page: 1,
      pageSize: 20,
      keyword: 'MacBook',
      status: 'in_use',
      department: '技术部',
      category: '笔记本电脑',
    };

    expect(params.page).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.keyword).toBe('MacBook');
    expect(params.status).toBe('in_use');
  });
});

describe('Device API Service', () => {
  it('should export deviceApi with CRUD methods', async () => {
    const { deviceApi } = await import('../device');

    expect(deviceApi).toBeDefined();
    expect(typeof deviceApi.getDevices).toBe('function');
    expect(typeof deviceApi.getDeviceById).toBe('function');
    expect(typeof deviceApi.createDevice).toBe('function');
    expect(typeof deviceApi.updateDevice).toBe('function');
    expect(typeof deviceApi.deleteDevice).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { DEVICE_API_ENDPOINTS } = await import('../device');

    expect(DEVICE_API_ENDPOINTS.list).toBe('/devices');
    expect(DEVICE_API_ENDPOINTS.detail).toBe('/devices');
    expect(DEVICE_API_ENDPOINTS.create).toBe('/devices');
    expect(DEVICE_API_ENDPOINTS.update).toBe('/devices');
    expect(DEVICE_API_ENDPOINTS.delete).toBe('/devices');
  });
});
