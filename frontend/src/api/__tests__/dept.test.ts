import { describe, expect, it, vi, beforeEach } from 'vitest';
import { deptApi } from '../dept';
import request from '../../lib/request';

vi.mock('../../lib/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Dept API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('应导出 deptApi 对象', () => {
    expect(deptApi).toBeDefined();
  });

  test('应包含 getTree 方法', () => {
    expect(typeof deptApi.getTree).toBe('function');
  });

  test('应包含 getById 方法', () => {
    expect(typeof deptApi.getById).toBe('function');
  });

  test('应包含 create 方法', () => {
    expect(typeof deptApi.create).toBe('function');
  });

  test('应包含 update 方法', () => {
    expect(typeof deptApi.update).toBe('function');
  });

  test('应包含 remove 方法', () => {
    expect(typeof deptApi.remove).toBe('function');
  });

  test('getTree 应调用 request.get 并传入正确路径', async () => {
    const mockData = { code: 200, msg: 'success', data: [] };
    (request.get as vi.Mock).mockResolvedValue(mockData);

    await deptApi.getTree();

    expect(request.get).toHaveBeenCalledWith('/depts');
  });

  test('getById 应调用 request.get 并传入正确路径', async () => {
    const mockData = { code: 200, msg: 'success', data: { id: 1, deptName: '技术部' } };
    (request.get as vi.Mock).mockResolvedValue(mockData);

    await deptApi.getById(1);

    expect(request.get).toHaveBeenCalledWith('/depts/1');
  });

  test('create 应调用 request.post 并传入正确路径和数据', async () => {
    const mockData = { code: 200, msg: 'success', data: { id: 1 } };
    (request.post as vi.Mock).mockResolvedValue(mockData);
    const deptData = { deptName: '技术部', parentId: 0 };

    await deptApi.create(deptData);

    expect(request.post).toHaveBeenCalledWith('/depts', deptData);
  });

  test('update 应调用 request.put 并传入正确路径和数据', async () => {
    const mockData = { code: 200, msg: 'success', data: { id: 1 } };
    (request.put as vi.Mock).mockResolvedValue(mockData);
    const deptData = { deptName: '研发部' };

    await deptApi.update(1, deptData);

    expect(request.put).toHaveBeenCalledWith('/depts/1', deptData);
  });

  test('remove 应调用 request.delete 并传入正确路径', async () => {
    const mockData = { code: 200, msg: 'success', data: null };
    (request.delete as vi.Mock).mockResolvedValue(mockData);

    await deptApi.remove(1);

    expect(request.delete).toHaveBeenCalledWith('/depts/1');
  });
});
