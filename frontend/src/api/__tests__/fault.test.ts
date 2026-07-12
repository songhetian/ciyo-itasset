import { describe, it, expect } from 'vitest';
import type { Fault, FaultSeverity, FaultStatus, CreateFaultRequest, UpdateFaultRequest, FaultQueryParams } from '../fault';

describe('Fault API Types', () => {
  it('should define Fault interface with required fields', () => {
    const fault: Fault = {
      id: '1',
      deviceId: 'device-1',
      deviceName: 'MacBook Pro 16',
      deviceAssetNo: 'IT-001',
      title: '无法开机',
      description: '按下电源键无反应',
      severity: 'high',
      status: 'reported',
      reporter: '张三',
      reporterId: 'user-1',
      reportedAt: '2024-01-15T08:00:00Z',
      handler: '',
      handlerId: '',
      handledAt: '',
      resolution: '',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z',
    };

    expect(fault.id).toBe('1');
    expect(fault.title).toBe('无法开机');
    expect(fault.severity).toBe('high');
    expect(fault.status).toBe('reported');
  });

  it('should define valid fault severities', () => {
    const severities: FaultSeverity[] = ['low', 'medium', 'high', 'critical'];
    expect(severities).toHaveLength(4);
    expect(severities).toContain('low');
    expect(severities).toContain('high');
    expect(severities).toContain('critical');
  });

  it('should define valid fault statuses', () => {
    const statuses: FaultStatus[] = [
      'reported',
      'processing',
      'resolved',
      'closed',
      'cancelled',
    ];
    expect(statuses).toHaveLength(5);
    expect(statuses).toContain('reported');
    expect(statuses).toContain('processing');
    expect(statuses).toContain('resolved');
  });

  it('should define CreateFaultRequest with required fields only', () => {
    const request: CreateFaultRequest = {
      deviceId: 'device-1',
      title: '无法开机',
      description: '按下电源键无反应',
      severity: 'high',
    };

    expect(request).not.toHaveProperty('id');
    expect(request).not.toHaveProperty('reporter');
    expect(request).not.toHaveProperty('createdAt');
  });

  it('should define UpdateFaultRequest with partial fields', () => {
    const request: UpdateFaultRequest = {
      status: 'processing',
      handler: '李四',
      handlerId: 'user-2',
    };

    expect(request.status).toBe('processing');
    expect(request.handler).toBe('李四');
  });

  it('should define FaultQueryParams with pagination and filters', () => {
    const params: FaultQueryParams = {
      page: 1,
      pageSize: 20,
      keyword: '无法开机',
      status: 'reported',
      severity: 'high',
      deviceId: 'device-1',
    };

    expect(params.page).toBe(1);
    expect(params.pageSize).toBe(20);
    expect(params.keyword).toBe('无法开机');
    expect(params.severity).toBe('high');
  });
});

describe('Fault API Service', () => {
  it('should export faultApi with CRUD methods', async () => {
    const { faultApi } = await import('../fault');

    expect(faultApi).toBeDefined();
    expect(typeof faultApi.getFaults).toBe('function');
    expect(typeof faultApi.getFaultById).toBe('function');
    expect(typeof faultApi.createFault).toBe('function');
    expect(typeof faultApi.updateFault).toBe('function');
    expect(typeof faultApi.deleteFault).toBe('function');
    expect(typeof faultApi.handleFault).toBe('function');
  });

  it('should have correct API endpoints', async () => {
    const { FAULT_API_ENDPOINTS } = await import('../fault');

    expect(FAULT_API_ENDPOINTS.list).toBe('/faults');
    expect(FAULT_API_ENDPOINTS.detail).toBe('/faults');
    expect(FAULT_API_ENDPOINTS.create).toBe('/faults');
    expect(FAULT_API_ENDPOINTS.update).toBe('/faults');
    expect(FAULT_API_ENDPOINTS.delete).toBe('/faults');
    expect(FAULT_API_ENDPOINTS.handle).toBe('/faults');
  });
});