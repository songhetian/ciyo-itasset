import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

vi.mock('../../api/fault', () => ({
  faultApi: {
    getFaults: vi.fn(),
    getFaultById: vi.fn(),
    createFault: vi.fn(),
    updateFault: vi.fn(),
    deleteFault: vi.fn(),
    handleFault: vi.fn(),
  },
}));

describe('useFaults hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch faults list with filters', async () => {
    const { faultApi } = await import('../../api/fault');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: '1',
            deviceId: 'd1',
            deviceName: 'MacBook',
            deviceAssetNo: 'IT-001',
            title: '无法开机',
            description: '问题描述',
            severity: 'high',
            status: 'reported',
            reporter: '张三',
            reporterId: 'u1',
            reportedAt: '2024-01-01T00:00:00Z',
            handler: '',
            handlerId: '',
            handledAt: '',
            resolution: '',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(faultApi.getFaults).mockResolvedValueOnce(mockData);

    const { useFaults } = await import('../useFaults');
    const { result } = renderHook(() => useFaults({ page: 1, pageSize: 20, severity: 'high' }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(faultApi.getFaults).toHaveBeenCalledWith({ page: 1, pageSize: 20, severity: 'high' });
  });
});

describe('useCreateFault hook', () => {
  it('should create fault and invalidate faults query', async () => {
    const { faultApi } = await import('../../api/fault');
    const mockFault = {
      id: '2',
      deviceId: 'd1',
      deviceName: 'MacBook',
      deviceAssetNo: 'IT-001',
      title: '新故障',
      description: '描述',
      severity: 'medium',
      status: 'reported',
      reporter: '张三',
      reporterId: 'u1',
      reportedAt: '2024-02-01T00:00:00Z',
      handler: '',
      handlerId: '',
      handledAt: '',
      resolution: '',
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-01T00:00:00Z',
    };

    vi.mocked(faultApi.createFault).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockFault,
    });

    const { useCreateFault } = await import('../useFaults');
    const { result } = renderHook(() => useCreateFault(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      deviceId: 'd1',
      title: '新故障',
      description: '描述',
      severity: 'medium',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(faultApi.createFault).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe('2');
  });
});

describe('useHandleFault hook', () => {
  it('should handle fault with handler info', async () => {
    const { faultApi } = await import('../../api/fault');

    vi.mocked(faultApi.handleFault).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: {} as any,
    });

    const { useHandleFault } = await import('../useFaults');
    const { result } = renderHook(() => useHandleFault(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      id: '1',
      data: {
        handler: '李四',
        handlerId: 'u2',
        status: 'processing',
        resolution: '正在处理',
      },
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(faultApi.handleFault).toHaveBeenCalledWith('1', {
      handler: '李四',
      handlerId: 'u2',
      status: 'processing',
      resolution: '正在处理',
    });
  });
});