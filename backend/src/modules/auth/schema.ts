import { z } from 'zod'
import { loginRequestSchema } from '@ciyo/shared'

// 引用 shared 的 loginRequestSchema（带中文错误消息），保持 loginSchema 别名兼容
export { loginRequestSchema as loginSchema }

export const loginResponseSchema = z.object({
  token: z.string()
})

export const meResponseSchema = z.object({
  id: z.number(),
  userName: z.string(),
  nickName: z.string(),
  email: z.string().nullable(),
  phonenumber: z.string().nullable(),
  status: z.string()
})

export type LoginInput = z.infer<typeof loginRequestSchema>
export type LoginResponse = z.infer<typeof loginResponseSchema>
export type MeResponse = z.infer<typeof meResponseSchema>
