import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const jobListQuerySchema = pageQuerySchema.extend({
  jobName: z.string().optional(),
  jobGroup: z.string().optional(),
  status: z.coerce.boolean().optional()
})

export const jobResponseSchema = z.object({
  id: z.number(),
  jobName: z.string(),
  jobGroup: z.string(),
  invokeTarget: z.string(),
  cronExpression: z.string(),
  misfirePolicy: z.string(),
  concurrent: z.boolean(),
  status: z.boolean(),
  startTime: z.date().or(z.string()).nullable(),
  endTime: z.date().or(z.string()).nullable(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable(),
  remark: z.string()
})

export const createJobSchema = z.object({
  jobName: z.string().min(1, '任务名称不能为空'),
  jobGroup: z.string().default('DEFAULT'),
  invokeTarget: z.string().min(1, '调用目标不能为空'),
  cronExpression: z.string().min(1, 'cron表达式不能为空'),
  misfirePolicy: z.string().default('3'),
  concurrent: z.boolean().default(true),
  status: z.boolean().default(false),
  startTime: z.string().datetime().optional().nullable(),
  endTime: z.string().datetime().optional().nullable(),
  remark: z.string().default('')
})

export const updateJobSchema = z.object({
  jobName: z.string().optional(),
  jobGroup: z.string().optional(),
  invokeTarget: z.string().optional(),
  cronExpression: z.string().optional(),
  misfirePolicy: z.string().optional(),
  concurrent: z.boolean().optional(),
  status: z.boolean().optional(),
  startTime: z.string().datetime().optional().nullable(),
  endTime: z.string().datetime().optional().nullable(),
  remark: z.string().optional()
})

export const jobListResponseSchema = z.object({
  list: z.array(jobResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export type JobResponse = z.infer<typeof jobResponseSchema>
export type JobListQuery = z.infer<typeof jobListQuerySchema>
export type CreateJobInput = z.infer<typeof createJobSchema>
export type UpdateJobInput = z.infer<typeof updateJobSchema>
export type JobListResponse = z.infer<typeof jobListResponseSchema>
