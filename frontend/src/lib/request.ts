import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { useStore } from '../store';
import { Message } from '@arco-design/web-react';

export interface Result<T = unknown> {
  code: number;
  msg: string;
  data: T;
}

export interface PageResult<T = unknown> {
  records: T[];
  total: number;
  size: number;
  current: number;
}

export interface RequestConfig extends AxiosRequestConfig {
  url: string;
}

const instance = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

function getToken(): string | null {
  return localStorage.getItem('token');
}

function setToken(token: string): void {
  localStorage.setItem('token', token);
}

function removeToken(): void {
  localStorage.removeItem('token');
}

instance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

instance.interceptors.response.use(
  (response: AxiosResponse<Result>) => {
    const { code, msg } = response.data;
    if (code !== 200) {
      if (code === 401) {
        removeToken();
        useStore.getState().logout();
        window.location.href = '/login';
      }
      Message.error(msg || '请求失败');
      return Promise.reject(new Error(msg));
    }
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      useStore.getState().logout();
      window.location.href = '/login';
    }
    Message.error(error.message || '网络错误');
    return Promise.reject(error);
  }
);

const request = <T = unknown>(config: RequestConfig): Promise<Result<T>> => {
  return instance.request<Result<T>>(config);
};

request.get = <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<Result<T>> => {
  return instance.get<Result<T>>(url, config);
};

request.post = <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<Result<T>> => {
  return instance.post<Result<T>>(url, data, config);
};

request.put = <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<Result<T>> => {
  return instance.put<Result<T>>(url, data, config);
};

request.delete = <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<Result<T>> => {
  return instance.delete<Result<T>>(url, config);
};

export { request, getToken, setToken, removeToken };
export default request;
