import { z } from 'zod'

export const userListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  status: z.string().optional()
})

export const userResponseSchema = z.object({
  id: z.number(),
  userName: z.string(),
  nickName: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  status: z.string(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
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
  phone: z.string().optional().nullable(),
  status: z.string().default('0')
})

export const updateUserSchema = z.object({
  nickName: z.string().min(1).max(30).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  status: z.string().optional()
})

export type UserListQuery = z.infer<typeof userListQuerySchema>
export type UserResponse = z.infer<typeof userResponseSchema>
export type UserListResponse = z.infer<typeof userListResponseSchema>
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
