import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const applyListQuerySchema = pageQuerySchema.extend({
  applyType: z.string().optional(),
  status: z.string().optional(),
  applicantId: z.coerce.number().int().optional()
})

export const applyResponseSchema = z.object({
  id: z.number(),
  applyNo: z.string(),
  applyType: z.string(),
  assetId: z.number().nullable(),
  assetType: z.string().nullable(),
  applicantId: z.number(),
  applicantDeptId: z.number().nullable(),
  description: z.string().nullable(),
  quantity: z.number(),
  status: z.string(),
  approverId: z.number().nullable(),
  approvalTime: z.date().or(z.string()).nullable(),
  approvalNote: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()).nullable()
})

export const applyListResponseSchema = z.object({
  list: z.array(applyResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createApplySchema = z.object({
  applyNo: z.string().min(2).max(50).optional(),
  applyType: z.enum(['device', 'accessory', 'repair']),
  assetId: z.number().int().positive(),
  assetType: z.string().optional(),
  description: z.string().min(1).max(1000),
  quantity: z.number().int().min(1).default(1)
})

export const approveApplySchema = z.object({
  approvalNote: z.string().max(255).optional().nullable()
})

export const rejectApplySchema = z.object({
  approvalNote: z.string().max(255).optional().nullable()
})

export type ApplyListQuery = z.infer<typeof applyListQuerySchema>
export type ApplyResponse = z.infer<typeof applyResponseSchema>
export type ApplyListResponse = z.infer<typeof applyListResponseSchema>
export type CreateApplyInput = z.infer<typeof createApplySchema>
export type ApproveApplyInput = z.infer<typeof approveApplySchema>
export type RejectApplyInput = z.infer<typeof rejectApplySchema>
