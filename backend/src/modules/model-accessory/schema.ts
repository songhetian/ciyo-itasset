import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const modelAccessoryListQuerySchema = pageQuerySchema.extend({
  modelId: z.coerce.number().int().optional(),
  accessoryId: z.coerce.number().int().optional()
})

export const modelAccessoryResponseSchema = z.object({
  id: z.number(),
  modelId: z.number(),
  accessoryId: z.number(),
  quantity: z.number(),
  model: z.object({
    id: z.number(),
    name: z.string()
  }).optional(),
  accessory: z.object({
    id: z.number(),
    name: z.string(),
    specifications: z.string().nullable()
  }).optional(),
  createTime: z.date().or(z.string()),
  updateTime: z.date().or(z.string()).nullable()
})

export const modelAccessoryListResponseSchema = z.object({
  list: z.array(modelAccessoryResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createModelAccessorySchema = z.object({
  modelId: z.number().int().positive(),
  accessoryId: z.number().int().positive(),
  quantity: z.number().int().min(1).default(1)
})

export const updateModelAccessorySchema = z.object({
  quantity: z.number().int().min(1).optional()
})

export type ModelAccessoryListQuery = z.infer<typeof modelAccessoryListQuerySchema>
export type ModelAccessoryResponse = z.infer<typeof modelAccessoryResponseSchema>
export type ModelAccessoryListResponse = z.infer<typeof modelAccessoryListResponseSchema>
export type CreateModelAccessoryInput = z.infer<typeof createModelAccessorySchema>
export type UpdateModelAccessoryInput = z.infer<typeof updateModelAccessorySchema>