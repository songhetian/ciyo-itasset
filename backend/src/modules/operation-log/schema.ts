import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const operationTypeSchema = z.enum([
  'create',
  'update',
  'delete',
  'allocate',
  'upgrade',
  'failure',
  'repair',
  'apply',
  'stocktake'
])
export type OperationType = z.infer<typeof operationTypeSchema>

export const operationLogListQuerySchema = pageQuerySchema.extend({
  operatorId: z.coerce.number().int().optional(),
  operationType: operationTypeSchema.optional(),
  entityType: z.string().optional(),
  entityId: z.coerce.number().int().optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional()
})

export const operationLogResponseSchema = z.object({
  id: z.number(),
  operatorId: z.number().nullable(),
  operatorName: z.string(),
  operationTime: z.date().or(z.string()),
  operationType: z.string(),
  entityType: z.string(),
  entityId: z.number().nullable(),
  beforeData: z.string().nullable(),
  afterData: z.string().nullable(),
  ipAddress: z.string().nullable()
})

export const operationLogListResponseSchema = z.object({
  list: z.array(operationLogResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createOperationLogSchema = z.object({
  operationType: operationTypeSchema,
  entityType: z.string().min(1).max(50),
  entityId: z.number().int().optional().nullable(),
  beforeData: z.unknown().optional().nullable(),
  afterData: z.unknown().optional().nullable(),
  ipAddress: z.string().optional().nullable()
})

export type OperationLogListQuery = z.infer<typeof operationLogListQuerySchema>
export type OperationLogResponse = z.infer<typeof operationLogResponseSchema>
export type OperationLogListResponse = z.infer<typeof operationLogListResponseSchema>
export type CreateOperationLogInput = z.infer<typeof createOperationLogSchema>
