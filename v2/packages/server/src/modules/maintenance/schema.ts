import { z } from 'zod'

export const maintenanceListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  deviceId: z.coerce.number().int().optional(),
  status: z.string().optional()
})

export const maintenanceResponseSchema = z.object({
  id: z.number(),
  deviceId: z.number(),
  deviceNo: z.string().nullable(),
  deviceName: z.string().nullable(),
  failureId: z.number().nullable(),
  failureName: z.string().nullable(),
  maintenanceType: z.string(),
  description: z.string().nullable(),
  status: z.string(),
  assigneeId: z.number().nullable(),
  assigneeName: z.string().nullable(),
  createTime: z.date().or(z.string()),
  completeTime: z.date().or(z.string()).nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const maintenanceListResponseSchema = z.object({
  list: z.array(maintenanceResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createMaintenanceSchema = z.object({
  deviceId: z.number().int(),
  failureId: z.number().int().optional().nullable(),
  maintenanceType: z.string().min(2).max(50),
  description: z.string().min(2),
  assigneeId: z.number().int().optional()
})

export const completeMaintenanceSchema = z.object({
  result: z.string().optional().nullable()
})

export type MaintenanceListQuery = z.infer<typeof maintenanceListQuerySchema>
export type MaintenanceResponse = z.infer<typeof maintenanceResponseSchema>
export type MaintenanceListResponse = z.infer<typeof maintenanceListResponseSchema>
export type CreateMaintenanceInput = z.infer<typeof createMaintenanceSchema>
export type CompleteMaintenanceInput = z.infer<typeof completeMaintenanceSchema>
