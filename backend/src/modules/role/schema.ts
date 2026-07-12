import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const roleListQuerySchema = pageQuerySchema.extend({
  status: z.string().optional()
})

export const roleResponseSchema = z.object({
  id: z.number(),
  roleName: z.string(),
  roleKey: z.string(),
  status: z.string(),
  remark: z.string().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateTime: z.date().or(z.string()).nullable()
})

export const roleListResponseSchema = z.object({
  list: z.array(roleResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createRoleSchema = z.object({
  roleName: z.string().min(2).max(50),
  roleKey: z.string().min(2).max(50),
  status: z.string().default('0'),
  remark: z.string().optional().nullable()
})

export const updateRoleSchema = z.object({
  roleName: z.string().min(2).max(50).optional(),
  status: z.string().optional(),
  remark: z.string().optional().nullable()
})

export type RoleListQuery = z.infer<typeof roleListQuerySchema>
export type RoleResponse = z.infer<typeof roleResponseSchema>
export type RoleListResponse = z.infer<typeof roleListResponseSchema>
export type CreateRoleInput = z.infer<typeof createRoleSchema>
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>
