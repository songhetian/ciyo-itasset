import { z } from 'zod'

export const failureListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  deviceId: z.coerce.number().int().optional(),
  status: z.string().optional()
})

export const failureResponseSchema = z.object({
  id: z.number(),
  deviceId: z.number(),
  deviceNo: z.string().nullable(),
  deviceName: z.string().nullable(),
  failureName: z.string(),
  failureDescription: z.string().nullable(),
  failureDate: z.date().or(z.string()),
  status: z.string(),
  reportedBy: z.number().nullable(),
  reportedName: z.string().nullable(),
  resolvedBy: z.number().nullable(),
  resolvedName: z.string().nullable(),
  resolvedDate: z.date().or(z.string()).nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const failureListResponseSchema = z.object({
  list: z.array(failureResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createFailureSchema = z.object({
  deviceId: z.number().int(),
  failureName: z.string().min(2).max(255),
  failureDescription: z.string().optional().nullable(),
  failureDate: z.string()
})

export const resolveFailureSchema = z.object({
  resolution: z.string().optional().nullable()
})

export type FailureListQuery = z.infer<typeof failureListQuerySchema>
export type FailureResponse = z.infer<typeof failureResponseSchema>
export type FailureListResponse = z.infer<typeof failureListResponseSchema>
export type CreateFailureInput = z.infer<typeof createFailureSchema>
export type ResolveFailureInput = z.infer<typeof resolveFailureSchema>
