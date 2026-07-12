import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const customFormListQuerySchema = pageQuerySchema.extend({
  formType: z.string().optional(),
  formCode: z.string().optional()
})

export const customFormSchema = z.object({
  id: z.number(),
  formName: z.string(),
  formCode: z.string(),
  formType: z.string().nullable(),
  status: z.string(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable()
})

export const customFormResponseSchema = customFormSchema

export const createCustomFormSchema = z.object({
  formName: z.string().min(1, '表单名称不能为空'),
  formCode: z.string().optional(),
  formType: z.string().optional(),
  status: z.string().optional()
})

export const updateCustomFormSchema = z.object({
  formName: z.string().optional(),
  formCode: z.string().optional(),
  formType: z.string().optional(),
  status: z.string().optional()
})

export const customFormListSchema = z.object({
  list: z.array(customFormResponseSchema),
  total: z.number()
})

export type CustomForm = z.infer<typeof customFormSchema>
export type CustomFormResponse = z.infer<typeof customFormResponseSchema>
export type CreateCustomFormInput = z.infer<typeof createCustomFormSchema>
export type UpdateCustomFormInput = z.infer<typeof updateCustomFormSchema>
