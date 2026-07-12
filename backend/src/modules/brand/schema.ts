import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const brandListQuerySchema = pageQuerySchema.extend({
  keyword: z.string().optional()
})

export const brandSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  deleted: z.boolean(),
  createTime: z.date().or(z.string()).nullable(),
  updateTime: z.date().or(z.string()).nullable(),
  createBy: z.number().nullable(),
  updateBy: z.number().nullable()
})

export const brandResponseSchema = brandSchema.omit({ deleted: true })

export const createBrandSchema = z.object({
  name: z.string().min(1, '品牌名称不能为空'),
  description: z.string().optional()
})

export const updateBrandSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional()
})

export const brandListSchema = z.object({
  list: z.array(brandResponseSchema),
  total: z.number()
})

export type Brand = z.infer<typeof brandSchema>
export type BrandResponse = z.infer<typeof brandResponseSchema>
export type CreateBrandInput = z.infer<typeof createBrandSchema>
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>