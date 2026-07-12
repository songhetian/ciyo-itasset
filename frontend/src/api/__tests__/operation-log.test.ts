import { describe, expect, it, vi, beforeEach } from 'vitest';
import { operationLogApi } from '../operation-log';
import request from '../../lib/request';

vi.mock('../../lib/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('OperationLog API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('应导出 operationLogApi 对象', () => {
    expect(operationLogApi).toBeDefined();
  });

  test('应包含 getList 方法', () => {
    expect(typeof operationLogApi.getList).toBe('function');
  });

  test('应包含 getById 方法', () => {
    expect(typeof operationLogApi.getById).toBe('function');
  });

  test('应包含 record 方法', () => {
    expect(typeof operationLogApi.record).toBe('function');
  });

  test('应包含 exportUrl 常量', () => {
    expect(typeof operationLogApi.exportUrl).toBe('string');
  });

  test('getList 应调用 request.get 并传入正确路径和查询参数', async () => {
    const mockData = { code: 200, msg: 'success', data: { list: [], total: 0, pageNum: 1, pageSize: 10 } };
    (request.get as vi.Mock).mockResolvedValue(mockData);

    const params = { pageNum: 1, pageSize: 10, operationType: 'create' as const };
    await operationLogApi.getList(params);

    expect(request.get).toHaveBeenCalledWith('/operation-logs', { params });
  });

  test('getById 应调用 request.get 传入 id', async () => {
    const mockData = { code: 200, msg: 'success', data: { id: 1 } };
    (request.get as vi.Mock).mockResolvedValue(mockData);

    await operationLogApi.getById(1);

    expect(request.get).toHaveBeenCalledWith('/operation-logs/1');
  });

  test('record 应调用 request.post 传入数据', async () => {
    const mockData = { code: 200, msg: 'success', data: { id: 1 } };
    (request.post as vi.Mock).mockResolvedValue(mockData);

    const data = { operationType: 'create' as const, entityType: 'device', entityId: 100 };
    await operationLogApi.record(data);

    expect(request.post).toHaveBeenCalledWith('/operation-logs', data);
  });
});
