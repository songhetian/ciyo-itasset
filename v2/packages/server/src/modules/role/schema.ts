import { z } from 'zod'

export const roleListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  status: z.string().optional()
})

export const roleResponseSchema = z.object({
  id: z.number(),
  roleName: z.string(),
  roleCode: z.string(),
  status: z.string(),
  remark: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const roleListResponseSchema = z.object({
  list: z.array(roleResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createRoleSchema = z.object({
  roleName: z.string().min(2).max(50),
  roleCode: z.string().min(2).max(50),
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
export type CreateRoleInput = z.infer<typeof createRoleSchema>
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>
