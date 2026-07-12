import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const msgListQuerySchema = pageQuerySchema.extend({
  keyword: z.string().optional(),
  type: z.string().optional(),
  sendStatus: z.string().optional()
})

export const msgSchema = z.object({
  id: z.number(),
  msgId: z.string().nullable(),
  title: z.string().nullable(),
  content: z.string().nullable(),
  msgParams: z.string().nullable(),
  receiver: z.string().nullable(),
  result: z.string().nullable(),
  sendNum: z.number(),
  type: z.string().nullable(),
  sendStatus: z.string(),
  sendTime: z.date().or(z.string()).nullable(),
  remark: z.string().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  createBy: z.number().nullable()
})

export const msgResponseSchema = msgSchema

export const createMsgSchema = z.object({
  msgId: z.string().optional(),
  title: z.string().optional(),
  content: z.string().optional(),
  msgParams: z.string().optional(),
  receiver: z.string().optional(),
  result: z.string().optional(),
  type: z.string().optional(),
  sendStatus: z.string().optional(),
  remark: z.string().optional()
})

export const updateMsgSchema = z.object({
  msgId: z.string().optional(),
  title: z.string().optional(),
  content: z.string().optional(),
  msgParams: z.string().optional(),
  receiver: z.string().optional(),
  result: z.string().optional(),
  type: z.string().optional(),
  sendStatus: z.string().optional(),
  remark: z.string().optional()
})

export const msgListSchema = z.object({
  list: z.array(msgResponseSchema),
  total: z.number()
})

export type Msg = z.infer<typeof msgSchema>
export type MsgResponse = z.infer<typeof msgResponseSchema>
export type CreateMsgInput = z.infer<typeof createMsgSchema>
export type UpdateMsgInput = z.infer<typeof updateMsgSchema>
