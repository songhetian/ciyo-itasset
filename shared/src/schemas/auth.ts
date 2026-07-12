import { z } from 'zod'

export const loginRequestSchema = z.object({
  username: z.string().min(1, '用户名不能为空').max(30, '用户名最多30个字符'),
  password: z.string().min(1, '密码不能为空').max(100, '密码最多100个字符')
})

export const loginResponseSchema = z.object({
  token: z.string()
})

export const loginErrorSchema = z.object({
  error: z.string()
})

export type LoginRequest = z.infer<typeof loginRequestSchema>
export type LoginResponse = z.infer<typeof loginResponseSchema>
export type LoginError = z.infer<typeof loginErrorSchema>
