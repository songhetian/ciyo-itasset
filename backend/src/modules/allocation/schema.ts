import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const allocationListQuerySchema = pageQuerySchema.extend({
  assetType: z.string().optional(),
  status: z.string().optional(),
  ownerId: z.coerce.number().int().optional()
})

export const allocationResponseSchema = z.object({
  id: z.number(),
  assetId: z.number(),
  assetType: z.string(),
  ownerId: z.number().nullable(),
  ownerType: z.string(),
  quantity: z.number(),
  allocationDate: z.date().or(z.string()),
  expectedReturnDate: z.date().or(z.string()).nullable(),
  returnDate: z.date().or(z.string()).nullable(),
  status: z.string(),
  note: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()).nullable()
})

export const allocationListResponseSchema = z.object({
  list: z.array(allocationResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createAllocationSchema = z.object({
  assetId: z.number().int().positive(),
  assetType: z.enum(['device', 'accessory']),
  ownerId: z.number().int().positive().optional(),
  ownerType: z.enum(['user', 'location', 'asset']).default('user'),
  quantity: z.number().int().min(1).default(1),
  expectedReturnDate: z.string().optional().nullable(),
  status: z.enum(['reserved', 'active']).default('active'),
  note: z.string().max(255).optional().nullable()
})

export type AllocationListQuery = z.infer<typeof allocationListQuerySchema>
export type AllocationResponse = z.infer<typeof allocationResponseSchema>
export type AllocationListResponse = z.infer<typeof allocationListResponseSchema>
export type CreateAllocationInput = z.infer<typeof createAllocationSchema>
