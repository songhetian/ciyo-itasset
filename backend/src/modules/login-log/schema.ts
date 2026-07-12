import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const loginLogStatusSchema = z.enum(['0', '1'])
export type LoginLogStatus = z.infer<typeof loginLogStatusSchema>

export const loginLogListQuerySchema = pageQuerySchema.extend({
  userName: z.string().optional(),
  status: loginLogStatusSchema.optional()
})

export const loginLogResponseSchema = z.object({
  id: z.number(),
  userName: z.string(),
  ipaddr: z.string(),
  status: z.string(),
  loginTime: z.date().or(z.string()).nullable(),
  msg: z.string()
})

export const loginLogListResponseSchema = z.object({
  list: z.array(loginLogResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export type LoginLogListQuery = z.infer<typeof loginLogListQuerySchema>
export type LoginLogResponse = z.infer<typeof loginLogResponseSchema>
export type LoginLogListResponse = z.infer<typeof loginLogListResponseSchema>
