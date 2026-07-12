import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Job {
  id: number;
  jobName: string;
  jobGroup: string;
  invokeTarget: string;
  cronExpression: string;
  misfirePolicy: string;
  concurrent: boolean;
  status: boolean;
  startTime: string | null;
  endTime: string | null;
  createBy: number | null;
  createTime: string | null;
  updateBy: number | null;
  updateTime: string | null;
  remark: string;
}

export interface CreateJobRequest {
  jobName: string;
  jobGroup?: string;
  invokeTarget: string;
  cronExpression: string;
  misfirePolicy?: string;
  concurrent?: boolean;
  status?: boolean;
  startTime?: string | null;
  endTime?: string | null;
  remark?: string;
}

export interface UpdateJobRequest {
  jobName?: string;
  jobGroup?: string;
  invokeTarget?: string;
  cronExpression?: string;
  misfirePolicy?: string;
  concurrent?: boolean;
  status?: boolean;
  startTime?: string | null;
  endTime?: string | null;
  remark?: string;
}

export interface JobQueryParams {
  pageNum?: number;
  pageSize?: number;
  jobName?: string;
  jobGroup?: string;
  status?: boolean;
}

export interface JobListResult {
  list: Job[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export const JOB_API_ENDPOINTS = {
  list: '/jobs',
  detail: '/jobs',
  create: '/jobs',
  update: '/jobs',
  delete: '/jobs',
  run: '/jobs',
  pause: '/jobs',
  resume: '/jobs',
} as const;

export const jobApi = {
  getJobs(params?: JobQueryParams): Promise<Result<JobListResult>> {
    return request.get<JobListResult>(JOB_API_ENDPOINTS.list, { params });
  },

  getJobById(id: number): Promise<Result<Job>> {
    return request.get<Job>(`${JOB_API_ENDPOINTS.detail}/${id}`);
  },

  createJob(data: CreateJobRequest): Promise<Result<Job>> {
    return request.post<Job>(JOB_API_ENDPOINTS.create, data);
  },

  updateJob(id: number, data: UpdateJobRequest): Promise<Result<Job>> {
    return request.put<Job>(`${JOB_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteJob(id: number): Promise<Result<void>> {
    return request.delete<void>(`${JOB_API_ENDPOINTS.delete}/${id}`);
  },

  runJob(id: number): Promise<Result<void>> {
    return request.put<void>(`${JOB_API_ENDPOINTS.run}/${id}/run`);
  },

  pauseJob(id: number): Promise<Result<Job>> {
    return request.put<Job>(`${JOB_API_ENDPOINTS.pause}/${id}/pause`);
  },

  resumeJob(id: number): Promise<Result<Job>> {
    return request.put<Job>(`${JOB_API_ENDPOINTS.resume}/${id}/resume`);
  },
};
