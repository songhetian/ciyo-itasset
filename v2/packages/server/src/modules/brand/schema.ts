import { z } from 'zod'

export const brandListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  status: z.string().optional()
})

export const brandResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  status: z.string(),
  remark: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const brandListResponseSchema = z.object({
  list: z.array(brandResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createBrandSchema = z.object({
  name: z.string().min(2).max(50),
  status: z.string().default('0'),
  remark: z.string().optional().nullable()
})

export const updateBrandSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  status: z.string().optional(),
  remark: z.string().optional().nullable()
})

export type BrandListQuery = z.infer<typeof brandListQuerySchema>
export type BrandResponse = z.infer<typeof brandResponseSchema>
export type BrandListResponse = z.infer<typeof brandListResponseSchema>
export type CreateBrandInput = z.infer<typeof createBrandSchema>
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>
