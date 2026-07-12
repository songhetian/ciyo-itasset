import { describe, it, expect } from 'vitest';
import type { Repair, RepairStatus, RepairPriority, CreateRepairRequest, UpdateRepairRequest, RepairQueryParams, ApproveRepairRequest } from '../repair';

describe('Repair API Types', () => {
  it('should define Repair interface with required fields', () => {
    const repair: Repair = {
      id: '1',
      deviceId: 'device-1',
      deviceName: 'MacBook Pro 16',
      deviceAssetNo: 'IT-001',
      faultId: 'fault-1',
      faultTitle: '无法开机',
      title: '更换主板',
      description: '需要更换主板',
      status: 'pending',
      priority: 'high',
      applicant: '张三',
      applicantId: 'user-1',
      appliedAt: '2024-01-15T08:00:00Z',
      approver: '',
      approverId: '',
      approvedAt: '',
      approvalComment: '',
      repairPerson: '',
      expectedCost: 5000,
      actualCost: 0,
      expectedCompleteDate: '2024-01-20',
      actualCompleteDate: '',
      repairResult: '',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z',
    };

    expect(repair.id).toBe('1');
    expect(repair.title).toBe('更换主板');
    expect(repair.status).toBe('pending');
    expect(repair.priority).toBe('high');
  });

  it('should define valid repair statuses', () => {
    const statuses: RepairStatus[] = [
      'pending',
      'approved',
      'rejected',
      'in_repair',
      'completed',
      'cancelled',
    ];
    expect(statuses).toHaveLength(6);
    expect(statuses).toContain('pending');
    expect(statuses).toContain('approved');
    expect(statuses).toContain('in_repair');
  });

  it('should define valid repair priorities', () => {
    const priorities: RepairPriority[] = ['low', 'medium', 'high', 'urgent'];
    expect(priorities).toHaveLength(4);
    expect(priorities).toContain('urgent');
  });

  it('should define CreateRepairRequest with required fields only', () => {
    const request: CreateRepairRequest = {
      deviceId: 'device-1',
      faultId: 'fault-1',
      title: '更换主板',
      description: '需要更换主板',
      priority: 'high',
      expectedCost: 5000,
      expectedCompleteDate: '2024-01-20',
    };

    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('applicant');
    expect(request).not.toHaveProperty('createdAt');
  });

  it('should define UpdateRepairRequest with partial fields', () => {
    const request: UpdateRepairRequest = {
      status: 'in_repair',
      repairPerson: '李四',
    };

    expect(request.status).toBe('in_repair');
    expect(request.repairPerson).toBe('李四');
  });

  it('should define ApproveRepairRequest', () => {
    const request: ApproveRepairRequest = {
      status: 'approved',
      approver: '王五',
      approverId: 'user-3',
      approvalComment: '同意维修',
    };

    expect(request.status).toBe('approved');
    expect(request.approver).toBe('王五');
  });

  it('should define RepairQueryParams with pagination and filters', () => {
    const params: RepairQueryParams = {
      page: 1,
      pageSize: 20,
      keyword: '主板',
      status: 'pending',
      priority: 'high',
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
    expect(typeof repairApi.approveRepair).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { REPAIR_API_ENDPOINTS } = await import('../repair');

    expect(REPAIR_API_ENDPOINTS.list).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.detail).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.create).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.update).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.delete).toBe('/repairs');
    expect(REPAIR_API_ENDPOINTS.approve).toBe('/repairs');
  });
});