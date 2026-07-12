import { describe, it, expect } from 'vitest';
import type { Application, ApplyType, ApplyStatus, CreateApplyRequest, ApplyQueryParams, ApproveApplyRequest, RejectApplyRequest } from '../apply';

describe('Apply API Types', () => {
  it('should define Application interface with required fields', () => {
    const application: Application = {
      id: 1,
      applyNo: 'APPLY-2024-001',
      applyType: 'device',
      assetId: 10,
      assetType: 'device',
      applicantId: 5,
      applicantDeptId: 2,
      description: '需要一台笔记本电脑用于开发',
      quantity: 1,
      status: 'pending',
      approverId: null,
      approvalTime: null,
      approvalNote: null,
      createdAt: '2024-06-01T08:00:00Z',
      updatedAt: null,
    };

    expect(application.id).toBe(1);
    expect(application.applyNo).toBe('APPLY-2024-001');
    expect(application.applyType).toBe('device');
    expect(application.status).toBe('pending');
  });

  it('should allow null optional fields', () => {
    const application: Application = {
      id: 2,
      applyNo: 'APPLY-2024-002',
      applyType: 'accessory',
      assetId: null,
      assetType: null,
      applicantId: 5,
      applicantDeptId: null,
      description: null,
      quantity: 2,
      status: 'approved',
      approverId: 1,
      approvalTime: '2024-06-02T10:00:00Z',
      approvalNote: '同意',
      createdAt: '2024-06-01T08:00:00Z',
      updatedAt: '2024-06-02T10:00:00Z',
    };

    expect(application.assetId).toBeNull();
    expect(application.applicantDeptId).toBeNull();
    expect(application.description).toBeNull();
  });

  it('should define valid ApplyType values', () => {
    const types: ApplyType[] = ['device', 'accessory', 'repair'];

    expect(types).toHaveLength(3);
    expect(types).toContain('device');
    expect(types).toContain('accessory');
    expect(types).toContain('repair');
  });

  it('should define valid ApplyStatus values', () => {
    const statuses: ApplyStatus[] = ['pending', 'approved', 'rejected', 'completed'];

    expect(statuses).toHaveLength(4);
    expect(statuses).toContain('pending');
    expect(statuses).toContain('approved');
    expect(statuses).toContain('rejected');
    expect(statuses).toContain('completed');
  });

  it('should define CreateApplyRequest with required fields', () => {
    const request: CreateApplyRequest = {
      applyType: 'device',
      assetId: 10,
      description: '需要一台笔记本电脑',
    };

    expect(request.applyType).toBe('device');
    expect(request.assetId).toBe(10);
    expect(request.description).toBe('需要一台笔记本电脑');
    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('createdAt');
  });

  it('should allow CreateApplyRequest with optional fields', () => {
    const request: CreateApplyRequest = {
      applyType: 'accessory',
      assetId: 20,
      assetType: 'accessory',
      description: '需要两个鼠标',
      quantity: 2,
    };

    expect(request.quantity).toBe(2);
    expect(request.assetType).toBe('accessory');
  });

  it('should define ApproveApplyRequest', () => {
    const request: ApproveApplyRequest = {
      approvalNote: '同意发放',
    };

    expect(request.approvalNote).toBe('同意发放');
  });

  it('should define RejectApplyRequest', () => {
    const request: RejectApplyRequest = {
      approvalNote: '库存不足，暂不批准',
    };

    expect(request.approvalNote).toBe('库存不足，暂不批准');
  });

  it('should define ApplyQueryParams with pagination and filters', () => {
    const params: ApplyQueryParams = {
      pageNum: 1,
      pageSize: 20,
      applyType: 'device',
      status: 'pending',
      applicantId: 5,
    };

    expect(params.pageNum).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.applyType).toBe('device');
    expect(params.status).toBe('pending');
    expect(params.applicantId).toBe(5);
  });
});

describe('Apply API Service', () => {
  it('should export applyApi with CRUD and workflow methods', async () => {
    const { applyApi } = await import('../apply');

    expect(applyApi).toBeDefined();
    expect(typeof applyApi.getApplications).toBe('function');
    expect(typeof applyApi.getApplicationById).toBe('function');
    expect(typeof applyApi.createApplication).toBe('function');
    expect(typeof applyApi.approveApplication).toBe('function');
    expect(typeof applyApi.rejectApplication).toBe('function');
    expect(typeof applyApi.completeApplication).toBe('function');
    expect(typeof applyApi.deleteApplication).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { APPLY_API_ENDPOINTS } = await import('../apply');

    expect(APPLY_API_ENDPOINTS.list).toBe('/applications');
    expect(APPLY_API_ENDPOINTS.detail).toBe('/applications');
    expect(APPLY_API_ENDPOINTS.create).toBe('/applications');
    expect(APPLY_API_ENDPOINTS.approve).toBe('/applications');
    expect(APPLY_API_ENDPOINTS.reject).toBe('/applications');
    expect(APPLY_API_ENDPOINTS.complete).toBe('/applications');
    expect(APPLY_API_ENDPOINTS.delete).toBe('/applications');
  });
});
