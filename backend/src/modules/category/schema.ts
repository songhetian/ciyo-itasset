import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const categoryListQuerySchema = pageQuerySchema.extend({
  keyword: z.string().optional(),
  categoryType: z.string().optional()
})

export const categoryResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string().nullable(),
  parentId: z.number().nullable(),
  categoryType: z.string(),
  createTime: z.date().or(z.string()),
  updateTime: z.date().or(z.string()).nullable()
})

export const categoryListResponseSchema = z.object({
  list: z.array(categoryResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createCategorySchema = z.object({
  name: z.string().min(1).max(255),
  code: z.string().max(50).optional(),
  parentId: z.number().optional().nullable(),
  categoryType: z.string().min(1).max(50)
})

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(255).optional(),
  code: z.string().max(50).optional(),
  parentId: z.number().optional().nullable(),
  categoryType: z.string().min(1).max(50).optional()
})

export type CategoryListQuery = z.infer<typeof categoryListQuerySchema>
export type CategoryResponse = z.infer<typeof categoryResponseSchema>
export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>
export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
