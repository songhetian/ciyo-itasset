import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const userListQuerySchema = pageQuerySchema.extend({
  deptId: z.coerce.number().int().optional(),
  status: z.string().optional()
})

export const userResponseSchema = z.object({
  id: z.number(),
  userName: z.string(),
  nickName: z.string(),
  email: z.string().nullable(),
  phonenumber: z.string().nullable(),
  status: z.string(),
  createTime: z.date().or(z.string()).nullable(),
  updateTime: z.date().or(z.string()).nullable()
})

export const userListResponseSchema = z.object({
  list: z.array(userResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createUserSchema = z.object({
  userName: z.string().min(2).max(30),
  nickName: z.string().min(1).max(30),
  password: z.string().min(6).max(100),
  email: z.string().email().optional().nullable(),
  phonenumber: z.string().optional().nullable(),
  status: z.string().default('0')
})

export const updateUserSchema = z.object({
  nickName: z.string().min(1).max(30).optional(),
  email: z.string().email().optional().nullable(),
  phonenumber: z.string().optional().nullable(),
  status: z.string().optional()
})

export const resetPasswordSchema = z.object({
  password: z.string().min(6).max(100)
})

export const updateProfileSchema = z.object({
  nickName: z.string().min(1).max(30).optional(),
  email: z.string().email().optional().nullable(),
  phonenumber: z.string().optional().nullable()
})

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(6).max(100),
  newPassword: z.string().min(6).max(100)
})

export type UserListQuery = z.infer<typeof userListQuerySchema>
export type UserResponse = z.infer<typeof userResponseSchema>
export type UserListResponse = z.infer<typeof userListResponseSchema>
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
