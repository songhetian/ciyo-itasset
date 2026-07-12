import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const accessoryBrandListQuerySchema = pageQuerySchema.extend({
  accessoryId: z.coerce.number().int().optional(),
  brandId: z.coerce.number().int().optional()
})

export const accessoryBrandResponseSchema = z.object({
  id: z.number(),
  accessoryId: z.number(),
  brandId: z.number(),
  accessory: z.object({
    id: z.number(),
    name: z.string()
  }).optional(),
  brand: z.object({
    id: z.number(),
    name: z.string()
  }).optional(),
  createTime: z.date().or(z.string()),
  updateTime: z.date().or(z.string()).nullable()
})

export const accessoryBrandListResponseSchema = z.object({
  list: z.array(accessoryBrandResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createAccessoryBrandSchema = z.object({
  accessoryId: z.number().int().positive(),
  brandId: z.number().int().positive()
})

export type AccessoryBrandListQuery = z.infer<typeof accessoryBrandListQuerySchema>
export type AccessoryBrandResponse = z.infer<typeof accessoryBrandResponseSchema>
export type AccessoryBrandListResponse = z.infer<typeof accessoryBrandListResponseSchema>
export type CreateAccessoryBrandInput = z.infer<typeof createAccessoryBrandSchema>