import { describe, expect, it, vi, beforeEach } from 'vitest';
import { deviceApi } from '../device';
import request from '../../lib/request';

vi.mock('../../lib/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Device API Service - scrap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('应包含 scrapDevice 方法', () => {
    expect(typeof deviceApi.scrapDevice).toBe('function');
  });

  it('scrapDevice 应调用 request.post 传入正确路径', async () => {
    const mockData = { code: 200, msg: 'success', data: { id: 1, assetStatus: 'scrapped' } };
    (request.post as vi.Mock).mockResolvedValue(mockData);

    await deviceApi.scrapDevice(1, '设备老化');

    expect(request.post).toHaveBeenCalledWith('/devices/1/scrap', { reason: '设备老化' });
  });

  it('scrapDevice 不传 reason 时不应发送 body', async () => {
    const mockData = { code: 200, msg: 'success', data: { id: 1, assetStatus: 'scrapped' } };
    (request.post as vi.Mock).mockResolvedValue(mockData);

    await deviceApi.scrapDevice(1);

    expect(request.post).toHaveBeenCalledWith('/devices/1/scrap', undefined);
  });
});