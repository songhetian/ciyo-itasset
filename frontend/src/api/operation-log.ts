import request from '../lib/request';
import type { Result, PageResult } from '../lib/request';

export type OperationType =
  | 'create'
  | 'update'
  | 'delete'
  | 'allocate'
  | 'upgrade'
  | 'failure'
  | 'repair'
  | 'apply'
  | 'stocktake';

export interface OperationLog {
  id: number;
  operatorId: number | null;
  operatorName: string;
  operationTime: string;
  operationType: OperationType | string;
  entityType: string;
  entityId: number | null;
  beforeData: string | null;
  afterData: string | null;
  ipAddress: string | null;
}

export interface OperationLogListQuery {
  pageNum?: number;
  pageSize?: number;
  operatorId?: number;
  operationType?: OperationType;
  entityType?: string;
  entityId?: number;
  startTime?: string;
  endTime?: string;
}

export interface CreateOperationLogInput {
  operationType: OperationType;
  entityType: string;
  entityId?: number;
  beforeData?: unknown;
  afterData?: unknown;
  ipAddress?: string;
}

export const OPERATION_LOG_API_ENDPOINTS = {
  list: '/operation-logs',
  export: '/operation-logs/export',
} as const;

export const operationLogApi = {
  exportUrl: OPERATION_LOG_API_ENDPOINTS.export,

  getList(params: OperationLogListQuery): Promise<Result<PageResult<OperationLog>>> {
    return request.get<PageResult<OperationLog>>(OPERATION_LOG_API_ENDPOINTS.list, { params });
  },

  getById(id: number): Promise<Result<OperationLog>> {
    return request.get<OperationLog>(`${OPERATION_LOG_API_ENDPOINTS.list}/${id}`);
  },

  record(data: CreateOperationLogInput): Promise<Result<OperationLog>> {
    return request.post<OperationLog>(OPERATION_LOG_API_ENDPOINTS.list, data);
  },
};

export default operationLogApi;
