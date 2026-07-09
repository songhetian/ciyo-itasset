import { z } from 'zod'

export const loginSchema = z.object({
  username: z.string().min(1).max(30),
  password: z.string().min(1).max(100)
})

export const loginResponseSchema = z.object({
  token: z.string()
})

export const meResponseSchema = z.object({
  id: z.number(),
  userName: z.string(),
  nickName: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  status: z.string()
})

export type LoginInput = z.infer<typeof loginSchema>
export type LoginResponse = z.infer<typeof loginResponseSchema>
export type MeResponse = z.infer<typeof meResponseSchema>
