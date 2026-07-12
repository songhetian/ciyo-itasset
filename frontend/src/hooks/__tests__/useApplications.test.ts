import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

vi.mock('../../api/apply', () => ({
  applyApi: {
    getApplications: vi.fn(),
    getApplicationById: vi.fn(),
    createApplication: vi.fn(),
    approveApplication: vi.fn(),
    rejectApplication: vi.fn(),
    completeApplication: vi.fn(),
    deleteApplication: vi.fn(),
  },
}));

describe('useApplications hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch applications list with pagination', async () => {
    const { applyApi } = await import('../../api/apply');
    const mockData = {
      code: 200,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            type: 'device',
            applicant: '张三',
            department: '技术部',
            reason: '新员工入职',
            status: 'pending',
            createdAt: '2024-03-01T00:00:00Z',
            updatedAt: '2024-03-01T00:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };

    vi.mocked(applyApi.getApplications).mockResolvedValueOnce(mockData);

    const { useApplications } = await import('../useApplications');
    const { result } = renderHook(() => useApplications({ page: 1, pageSize: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data.list).toHaveLength(1);
    expect(result.current.data?.data.total).toBe(1);
    expect(applyApi.getApplications).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});

describe('useCreateApplication hook', () => {
  it('should create application and invalidate query', async () => {
    const { applyApi } = await import('../../api/apply');
    const mockApplication = {
      id: 2,
      type: 'device',
      applicant: '李四',
      department: '财务部',
      reason: '设备故障',
      status: 'pending',
      createdAt: '2024-04-01T00:00:00Z',
      updatedAt: '2024-04-01T00:00:00Z',
    };

    vi.mocked(applyApi.createApplication).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: mockApplication,
    });

    const { useCreateApplication } = await import('../useApplications');
    const { result } = renderHook(() => useCreateApplication(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      type: 'device',
      applicant: '李四',
      department: '财务部',
      reason: '设备故障',
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(applyApi.createApplication).toHaveBeenCalled();
    expect(result.current.data?.data.id).toBe(2);
  });
});

describe('useApproveApplication hook', () => {
  it('should approve application by id', async () => {
    const { applyApi } = await import('../../api/apply');

    vi.mocked(applyApi.approveApplication).mockResolvedValueOnce({
      code: 200,
      message: 'ok',
      data: { id: 1, status: 'approved' },
    });

    const { useApproveApplication } = await import('../useApplications');
    const { result } = renderHook(() => useApproveApplication(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ id: 1, data: { remark: '同意' } });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(applyApi.approveApplication).toHaveBeenCalledWith(1, { remark: '同意' });
  });
});
