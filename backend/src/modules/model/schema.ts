import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const modelListQuerySchema = pageQuerySchema.extend({
  keyword: z.string().optional(),
  categoryId: z.coerce.number().int().optional()
})

export const modelResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  modelNumber: z.string().nullable(),
  categoryId: z.number(),
  accessories: z.array(z.object({
    accessoryId: z.number(),
    quantity: z.number(),
    accessory: z.object({
      id: z.number(),
      name: z.string(),
      assetNumber: z.string(),
      specifications: z.string().nullable()
    })
  })).optional(),
  createTime: z.date().or(z.string()),
  updateTime: z.date().or(z.string()).nullable(),
  createBy: z.number().nullable(),
  updateBy: z.number().nullable()
})

export const modelListResponseSchema = z.object({
  list: z.array(modelResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createModelSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  modelNumber: z.string().max(100).optional(),
  categoryId: z.number().int().positive(),
  accessories: z.array(z.object({
    accessoryId: z.number().int().positive(),
    quantity: z.number().int().positive().default(1)
  })).optional()
})

export const updateModelSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  modelNumber: z.string().max(100).optional(),
  categoryId: z.number().int().positive().optional(),
  accessories: z.array(z.object({
    accessoryId: z.number().int().positive(),
    quantity: z.number().int().positive().default(1)
  })).optional()
})

export type ModelListQuery = z.infer<typeof modelListQuerySchema>
export type ModelResponse = z.infer<typeof modelResponseSchema>
export type ModelListResponse = z.infer<typeof modelListResponseSchema>
export type CreateModelInput = z.infer<typeof createModelSchema>
export type UpdateModelInput = z.infer<typeof updateModelSchema>