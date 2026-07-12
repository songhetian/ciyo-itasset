import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const jobLogListQuerySchema = pageQuerySchema.extend({
  jobName: z.string().optional(),
  status: z.string().optional()
})

export const jobLogResponseSchema = z.object({
  id: z.number(),
  jobName: z.string(),
  jobGroup: z.string(),
  invokeTarget: z.string(),
  jobMessage: z.string(),
  status: z.string(),
  exceptionInfo: z.string(),
  createTime: z.date().or(z.string()).nullable()
})

export const jobLogListResponseSchema = z.object({
  list: z.array(jobLogResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export type JobLogResponse = z.infer<typeof jobLogResponseSchema>
export type JobLogListQuery = z.infer<typeof jobLogListQuerySchema>
export type JobLogListResponse = z.infer<typeof jobLogListResponseSchema>
