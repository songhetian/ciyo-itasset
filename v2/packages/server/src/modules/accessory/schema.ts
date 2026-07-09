import { z } from 'zod'

export const accessoryListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  categoryId: z.coerce.number().int().optional(),
  brandId: z.coerce.number().int().optional(),
  status: z.string().optional(),
  lowStock: z.enum(['true', 'false']).optional()
})

export const accessoryBrandSchema = z.object({
  id: z.number(),
  name: z.string()
})

export const accessoryResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  assetNumber: z.string(),
  categoryId: z.number(),
  specifications: z.string().nullable(),
  quantity: z.number(),
  minQuantity: z.number(),
  serialNumber: z.string().nullable(),
  description: z.string().nullable(),
  status: z.string(),
  brands: z.array(accessoryBrandSchema).optional(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const accessoryListResponseSchema = z.object({
  list: z.array(accessoryResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createAccessorySchema = z.object({
  name: z.string().min(2).max(200),
  assetNumber: z.string().min(2).max(50),
  categoryId: z.number().int(),
  specifications: z.string().optional().nullable(),
  quantity: z.number().int().min(0).default(0),
  minQuantity: z.number().int().min(0).default(0),
  serialNumber: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  status: z.string().default('0'),
  brandIds: z.array(z.number().int()).optional()
})

export const updateAccessorySchema = z.object({
  name: z.string().min(2).max(200).optional(),
  categoryId: z.number().int().optional(),
  specifications: z.string().optional().nullable(),
  quantity: z.number().int().min(0).optional(),
  minQuantity: z.number().int().min(0).optional(),
  serialNumber: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  status: z.string().optional(),
  brandIds: z.array(z.number().int()).optional()
})

export type AccessoryListQuery = z.infer<typeof accessoryListQuerySchema>
export type AccessoryResponse = z.infer<typeof accessoryResponseSchema>
export type AccessoryListResponse = z.infer<typeof accessoryListResponseSchema>
export type CreateAccessoryInput = z.infer<typeof createAccessorySchema>
export type UpdateAccessoryInput = z.infer<typeof updateAccessorySchema>
