import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Config {
  id: number;
  configName: string;
  configKey: string;
  configValue: string;
  configType: string;
  createTime: string | null;
  updateTime: string | null;
  createBy: number | null;
  updateBy: number | null;
  remark: string | null;
}

export interface CreateConfigRequest {
  configName: string;
  configKey: string;
  configValue: string;
  configType?: string;
  remark?: string;
}

export interface UpdateConfigRequest {
  configName?: string;
  configKey?: string;
  configValue?: string;
  configType?: string;
  remark?: string;
}

export interface ConfigQueryParams {
  pageNum?: number;
  pageSize?: number;
  configName?: string;
  configKey?: string;
  configType?: string;
}

export interface ConfigListResult {
  list: Config[];
  total: number;
}

export const CONFIG_API_ENDPOINTS = {
  list: '/configs',
  detail: '/configs',
  create: '/configs',
  update: '/configs',
  delete: '/configs',
} as const;

export const configApi = {
  getConfigs(params?: ConfigQueryParams): Promise<Result<ConfigListResult>> {
    return request.get<ConfigListResult>(CONFIG_API_ENDPOINTS.list, { params });
  },

  getConfigById(id: number): Promise<Result<Config>> {
    return request.get<Config>(`${CONFIG_API_ENDPOINTS.detail}/${id}`);
  },

  createConfig(data: CreateConfigRequest): Promise<Result<Config>> {
    return request.post<Config>(CONFIG_API_ENDPOINTS.create, data);
  },

  updateConfig(id: number, data: UpdateConfigRequest): Promise<Result<Config>> {
    return request.put<Config>(`${CONFIG_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteConfig(id: number): Promise<Result<void>> {
    return request.delete<void>(`${CONFIG_API_ENDPOINTS.delete}/${id}`);
  },
};
