import request from '../lib/request';
import type { Result } from '../lib/request';

export interface SysFile {
  id: number;
  originName: string | null;
  fileName: string | null;
  filePath: string | null;
  fileSize: number | null;
  fileType: string | null;
  fileExt: string | null;
  bucketName: string | null;
  status: string;
  createTime: string | null;
  updateTime: string | null;
  createBy: number | null;
  updateBy: number | null;
}

export interface UploadFileRequest {
  originName: string;
  fileName?: string;
  filePath?: string;
  fileSize?: number;
  fileType?: string;
  fileExt?: string;
  bucketName?: string;
}

export interface SysFileQueryParams {
  pageNum?: number;
  pageSize?: number;
  originName?: string;
  fileType?: string;
  createBy?: number;
}

export interface SysFileListResult {
  list: SysFile[];
  total: number;
}

export const SYS_FILE_API_ENDPOINTS = {
  list: '/sys-files',
  detail: '/sys-files',
  upload: '/sys-files/upload',
  delete: '/sys-files',
} as const;

export const sysFileApi = {
  getSysFiles(params?: SysFileQueryParams): Promise<Result<SysFileListResult>> {
    return request.get<SysFileListResult>(SYS_FILE_API_ENDPOINTS.list, { params });
  },

  getSysFileById(id: number): Promise<Result<SysFile>> {
    return request.get<SysFile>(`${SYS_FILE_API_ENDPOINTS.detail}/${id}`);
  },

  uploadFile(data: UploadFileRequest): Promise<Result<SysFile>> {
    return request.post<SysFile>(SYS_FILE_API_ENDPOINTS.upload, data);
  },

  deleteSysFile(id: number): Promise<Result<void>> {
    return request.delete<void>(`${SYS_FILE_API_ENDPOINTS.delete}/${id}`);
  },
};
