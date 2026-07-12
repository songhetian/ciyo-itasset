import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const msgTemplateListQuerySchema = pageQuerySchema.extend({
  keyword: z.string().optional(),
  templateType: z.string().optional()
})

export const msgTemplateSchema = z.object({
  id: z.number(),
  templateName: z.string(),
  templateCode: z.string(),
  templateContent: z.string().nullable(),
  templateType: z.string(),
  status: z.string(),
  createTime: z.date().or(z.string()).nullable(),
  updateTime: z.date().or(z.string()).nullable(),
  createBy: z.number().nullable(),
  updateBy: z.number().nullable()
})

export const msgTemplateResponseSchema = msgTemplateSchema

export const createMsgTemplateSchema = z.object({
  templateName: z.string().min(1, '模板名称不能为空'),
  templateCode: z.string().optional(),
  templateContent: z.string().optional(),
  templateType: z.string().min(1, '模板类型不能为空'),
  status: z.string().optional()
})

export const updateMsgTemplateSchema = z.object({
  templateName: z.string().optional(),
  templateCode: z.string().optional(),
  templateContent: z.string().optional(),
  templateType: z.string().optional(),
  status: z.string().optional()
})

export const msgTemplateListSchema = z.object({
  list: z.array(msgTemplateResponseSchema),
  total: z.number()
})

export type MsgTemplate = z.infer<typeof msgTemplateSchema>
export type MsgTemplateResponse = z.infer<typeof msgTemplateResponseSchema>
export type CreateMsgTemplateInput = z.infer<typeof createMsgTemplateSchema>
export type UpdateMsgTemplateInput = z.infer<typeof updateMsgTemplateSchema>
