import { describe, it, expect } from 'vitest';
import type { Repair, RepairStatus, CreateRepairRequest, UpdateRepairRequest, RepairQueryParams } from '../repair';

describe('Repair API Types', () => {
  it('should define Repair interface with required fields', () => {
    const repair: Repair = {
      id: 1,
      deviceId: 1,
      deviceNo: 'IT-001',
      deviceName: 'MacBook Pro 16',
      failureId: 1,
      failureName: '无法开机',
      maintenanceType: '更换主板',
      description: '需要更换主板',
      status: 'pending',
      assigneeId: 1,
      assigneeName: '张三',
      completeTime: null,
      createTime: '2024-01-15T08:00:00Z',
      updateTime: '2024-01-15T08:00:00Z',
    };

    expect(repair.id).toBe(1);
    expect(repair.maintenanceType).toBe('更换主板');
    expect(repair.status).toBe('pending');
  });

  it('should define valid repair statuses', () => {
    const statuses: RepairStatus[] = [
      'pending',
      'in_progress',
      'completed',
      'cancelled',
    ];
    expect(statuses).toHaveLength(4);
    expect(statuses).toContain('pending');
    expect(statuses).toContain('in_progress');
    expect(statuses).toContain('completed');
    expect(statuses).toContain('cancelled');
  });

  it('should define CreateRepairRequest with required fields only', () => {
    const request: CreateRepairRequest = {
      deviceId: 1,
      failureId: 1,
      maintenanceType: '更换主板',
      description: '需要更换主板',
      assigneeId: 1,
    };

    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('assigneeName');
    expect(request).not.toHaveProperty('createTime');
  });

  it('should define UpdateRepairRequest with partial fields', () => {
    const request: UpdateRepairRequest = {
      maintenanceType: '更换屏幕',
      description: '更新描述',
    };

    expect(request.maintenanceType).toBe('更换屏幕');
    expect(request.description).toBe('更新描述');
  });

  it('should define RepairQueryParams with pagination and filters', () => {
    const params: RepairQueryParams = {
      page: 1,
      pageSize: 20,
      keyword: '主板',
      status: 'pending',
    };

    expect(params.page).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.keyword).toBe('主板');
  });
});

describe('Repair API Service', () => {
  it('should export repairApi with CRUD methods', async () => {
    const { repairApi } = await import('../repair');

    expect(repairApi).toBeDefined();
    expect(typeof repairApi.getRepairs).toBe('function');
    expect(typeof repairApi.getRepairById).toBe('function');
    expect(typeof repairApi.createRepair).toBe('function');
    expect(typeof repairApi.updateRepair).toBe('function');
    expect(typeof repairApi.deleteRepair).toBe('function');
    expect(typeof repairApi.startRepair).toBe('function');
    expect(typeof repairApi.completeRepair).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { REPAIR_API_ENDPOINTS } = await import('../repair');

    expect(REPAIR_API_ENDPOINTS.list).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.detail).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.create).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.update).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.delete).toBe('/repairs');
  });
});
