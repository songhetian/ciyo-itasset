import { z } from 'zod'

export const modelAccessoryInputSchema = z.object({
  accessoryId: z.number().int(),
  quantity: z.number().int().min(1).default(1)
})

export const modelAccessoryResponseSchema = z.object({
  accessoryId: z.number(),
  quantity: z.number(),
  accessory: z.object({
    id: z.number(),
    name: z.string(),
    assetNumber: z.string(),
    specifications: z.string().nullable()
  })
})

export const modelListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  categoryId: z.coerce.number().int().optional(),
  status: z.string().optional()
})

export const modelResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  modelNumber: z.string(),
  categoryId: z.number(),
  status: z.string(),
  description: z.string().nullable(),
  accessories: z.array(modelAccessoryResponseSchema).optional(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const modelListResponseSchema = z.object({
  list: z.array(modelResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createModelSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  modelNumber: z.string().min(2).max(50),
  categoryId: z.number().int(),
  status: z.string().default('0'),
  description: z.string().optional().nullable(),
  accessories: z.array(modelAccessoryInputSchema).default([])
})

export const updateModelSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  categoryId: z.number().int().optional(),
  status: z.string().optional(),
  description: z.string().optional().nullable(),
  accessories: z.array(modelAccessoryInputSchema).optional()
})

export type ModelListQuery = z.infer<typeof modelListQuerySchema>
export type ModelResponse = z.infer<typeof modelResponseSchema>
export type ModelListResponse = z.infer<typeof modelListResponseSchema>
export type CreateModelInput = z.infer<typeof createModelSchema>
export type UpdateModelInput = z.infer<typeof updateModelSchema>
export type ModelAccessoryInput = z.infer<typeof modelAccessoryInputSchema>
