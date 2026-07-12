import request from '../lib/request';
import type { Result } from '../lib/request';

export interface JobLog {
  id: number;
  jobName: string;
  jobGroup: string;
  invokeTarget: string;
  jobMessage: string;
  status: string;
  exceptionInfo: string;
  createTime: string | null;
}

export interface JobLogQueryParams {
  pageNum?: number;
  pageSize?: number;
  jobName?: string;
  status?: string;
}

export interface JobLogListResult {
  list: JobLog[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export const JOB_LOG_API_ENDPOINTS = {
  list: '/job-logs',
  detail: '/job-logs',
  delete: '/job-logs',
  clear: '/job-logs/clear',
} as const;

export const jobLogApi = {
  getJobLogs(params?: JobLogQueryParams): Promise<Result<JobLogListResult>> {
    return request.get<JobLogListResult>(JOB_LOG_API_ENDPOINTS.list, { params });
  },

  getJobLogById(id: number): Promise<Result<JobLog>> {
    return request.get<JobLog>(`${JOB_LOG_API_ENDPOINTS.detail}/${id}`);
  },

  deleteJobLog(id: number): Promise<Result<void>> {
    return request.delete<void>(`${JOB_LOG_API_ENDPOINTS.delete}/${id}`);
  },

  clearJobLogs(): Promise<Result<{ count: number }>> {
    return request.delete<{ count: number }>(JOB_LOG_API_ENDPOINTS.clear);
  },
};
