import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const customFieldListQuerySchema = pageQuerySchema.extend({
  formId: z.coerce.number().optional(),
  fieldKey: z.string().optional()
})

export const customFieldSchema = z.object({
  id: z.number(),
  formId: z.number(),
  fieldKey: z.string(),
  fieldLabel: z.string(),
  fieldType: z.string(),
  fieldProps: z.string().nullable(),
  fieldRules: z.string().nullable(),
  fieldSort: z.number(),
  isRequired: z.string(),
  isUnique: z.string(),
  isSearch: z.string(),
  isEdit: z.string(),
  isShow: z.string(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable()
})

export const customFieldResponseSchema = customFieldSchema

export const createCustomFieldSchema = z.object({
  formId: z.number(),
  fieldKey: z.string().optional(),
  fieldLabel: z.string().min(1, '字段名称不能为空'),
  fieldType: z.string().min(1, '字段类型不能为空'),
  fieldProps: z.string().optional(),
  fieldRules: z.string().optional(),
  fieldSort: z.number().optional(),
  isRequired: z.string().optional(),
  isUnique: z.string().optional(),
  isSearch: z.string().optional(),
  isEdit: z.string().optional(),
  isShow: z.string().optional()
})

export const updateCustomFieldSchema = z.object({
  formId: z.number().optional(),
  fieldKey: z.string().optional(),
  fieldLabel: z.string().optional(),
  fieldType: z.string().optional(),
  fieldProps: z.string().optional(),
  fieldRules: z.string().optional(),
  fieldSort: z.number().optional(),
  isRequired: z.string().optional(),
  isUnique: z.string().optional(),
  isSearch: z.string().optional(),
  isEdit: z.string().optional(),
  isShow: z.string().optional()
})

export const customFieldListSchema = z.object({
  list: z.array(customFieldResponseSchema),
  total: z.number()
})

export type CustomField = z.infer<typeof customFieldSchema>
export type CustomFieldResponse = z.infer<typeof customFieldResponseSchema>
export type CreateCustomFieldInput = z.infer<typeof createCustomFieldSchema>
export type UpdateCustomFieldInput = z.infer<typeof updateCustomFieldSchema>
