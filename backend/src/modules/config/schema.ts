import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const configListQuerySchema = pageQuerySchema.extend({
  configName: z.string().optional(),
  configKey: z.string().optional(),
  configType: z.string().optional()
})

export const configSchema = z.object({
  id: z.number(),
  configName: z.string(),
  configKey: z.string(),
  configValue: z.string(),
  configType: z.string(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable(),
  remark: z.string().nullable()
})

export const configResponseSchema = configSchema

export const createConfigSchema = z.object({
  configName: z.string().min(1, '参数名称不能为空'),
  configKey: z.string().min(1, '参数键名不能为空'),
  configValue: z.string().min(1, '参数键值不能为空'),
  configType: z.string().default('N'),
  remark: z.string().optional()
})

export const updateConfigSchema = z.object({
  configName: z.string().optional(),
  configKey: z.string().optional(),
  configValue: z.string().optional(),
  configType: z.string().optional(),
  remark: z.string().optional()
})

export const configListSchema = z.object({
  list: z.array(configResponseSchema),
  total: z.number()
})

export type Config = z.infer<typeof configSchema>
export type ConfigResponse = z.infer<typeof configResponseSchema>
export type CreateConfigInput = z.infer<typeof createConfigSchema>
export type UpdateConfigInput = z.infer<typeof updateConfigSchema>
