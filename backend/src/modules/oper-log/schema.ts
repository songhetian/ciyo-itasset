import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const operLogListQuerySchema = pageQuerySchema.extend({
  title: z.string().optional(),
  operName: z.string().optional(),
  businessType: z.coerce.number().int().optional(),
  status: z.coerce.number().int().optional()
})

export const operLogResponseSchema = z.object({
  id: z.number(),
  title: z.string(),
  businessType: z.number(),
  method: z.string(),
  requestMethod: z.string(),
  operatorType: z.number(),
  operName: z.string(),
  deptName: z.string(),
  operUrl: z.string(),
  operIp: z.string(),
  operLocation: z.string(),
  operParam: z.string(),
  jsonResult: z.string(),
  status: z.number(),
  errorMsg: z.string(),
  operTime: z.date().or(z.string()).nullable()
})

export const operLogListResponseSchema = z.object({
  list: z.array(operLogResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export type OperLogListQuery = z.infer<typeof operLogListQuerySchema>
export type OperLogResponse = z.infer<typeof operLogResponseSchema>
export type OperLogListResponse = z.infer<typeof operLogListResponseSchema>
