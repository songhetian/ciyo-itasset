import { describe, it, expect } from 'vitest';
import type { DeviceUpgrade, OperationType, CreateDeviceUpgradeRequest, DeviceUpgradeQueryParams } from '../device-upgrade';

describe('DeviceUpgrade API Types', () => {
  it('should define DeviceUpgrade interface with required fields', () => {
    const upgrade: DeviceUpgrade = {
      id: 1,
      deviceId: 10,
      accessoryId: 5,
      operationType: 'ADD',
      originalAccessoryId: null,
      quantity: 2,
      note: '增加内存条',
      createdAt: '2024-06-01T08:00:00Z',
      updatedAt: '2024-06-01T08:00:00Z',
    };

    expect(upgrade.id).toBe(1);
    expect(upgrade.deviceId).toBe(10);
    expect(upgrade.accessoryId).toBe(5);
    expect(upgrade.operationType).toBe('ADD');
  });

  it('should allow null optional fields', () => {
    const upgrade: DeviceUpgrade = {
      id: 2,
      deviceId: 20,
      accessoryId: 8,
      operationType: 'REMOVE',
      originalAccessoryId: 3,
      quantity: 1,
      note: null,
      createdAt: '2024-06-01T08:00:00Z',
      updatedAt: null,
    };

    expect(upgrade.originalAccessoryId).toBe(3);
    expect(upgrade.note).toBeNull();
    expect(upgrade.updatedAt).toBeNull();
  });

  it('should define valid OperationType values', () => {
    const types: OperationType[] = ['ADD', 'REPLACE', 'REMOVE'];

    expect(types).toHaveLength(3);
    expect(types).toContain('ADD');
    expect(types).toContain('REPLACE');
    expect(types).toContain('REMOVE');
  });

  it('should define CreateDeviceUpgradeRequest with required fields', () => {
    const request: CreateDeviceUpgradeRequest = {
      deviceId: 10,
      accessoryId: 5,
      operationType: 'ADD',
    };

    expect(request.deviceId).toBe(10);
    expect(request.accessoryId).toBe(5);
    expect(request.operationType).toBe('ADD');
    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createdAt');
  });

  it('should allow CreateDeviceUpgradeRequest with optional fields', () => {
    const request: CreateDeviceUpgradeRequest = {
      deviceId: 10,
      accessoryId: 5,
      operationType: 'REPLACE',
      originalAccessoryId: 3,
      quantity: 1,
      note: '替换为更大容量的硬盘',
    };

    expect(request.originalAccessoryId).toBe(3);
    expect(request.quantity).toBe(1);
    expect(request.note).toBe('替换为更大容量的硬盘');
  });

  it('should define DeviceUpgradeQueryParams with pagination and filters', () => {
    const params: DeviceUpgradeQueryParams = {
      pageNum: 1,
      pageSize: 20,
      deviceId: 10,
      operationType: 'ADD',
    };

    expect(params.pageNum).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.deviceId).toBe(10);
    expect(params.operationType).toBe('ADD');
  });
});

describe('DeviceUpgrade API Service', () => {
  it('should export deviceUpgradeApi with CRUD methods', async () => {
    const { deviceUpgradeApi } = await import('../device-upgrade');

    expect(deviceUpgradeApi).toBeDefined();
    expect(typeof deviceUpgradeApi.getUpgrades).toBe('function');
    expect(typeof deviceUpgradeApi.getUpgradeById).toBe('function');
    expect(typeof deviceUpgradeApi.createUpgrade).toBe('function');
    expect(typeof deviceUpgradeApi.deleteUpgrade).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { DEVICE_UPGRADE_API_ENDPOINTS } = await import('../device-upgrade');

    expect(DEVICE_UPGRADE_API_ENDPOINTS.list).toBe('/device-upgrades');
    expect(DEVICE_UPGRADE_API_ENDPOINTS.detail).toBe('/device-upgrades');
    expect(DEVICE_UPGRADE_API_ENDPOINTS.create).toBe('/device-upgrades');
    expect(DEVICE_UPGRADE_API_ENDPOINTS.delete).toBe('/device-upgrades');
  });
});
