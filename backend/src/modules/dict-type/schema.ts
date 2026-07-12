import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const dictTypeListQuerySchema = pageQuerySchema.extend({
  dictName: z.string().optional(),
  dictType: z.string().optional(),
  status: z.string().optional()
})

export const dictTypeSchema = z.object({
  id: z.number(),
  dictName: z.string(),
  dictType: z.string(),
  status: z.string(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable(),
  remark: z.string().nullable()
})

export const dictTypeResponseSchema = dictTypeSchema

export const createDictTypeSchema = z.object({
  dictName: z.string().min(1, '字典名称不能为空'),
  dictType: z.string().min(1, '字典类型不能为空'),
  status: z.string().optional(),
  remark: z.string().optional()
})

export const updateDictTypeSchema = z.object({
  dictName: z.string().optional(),
  dictType: z.string().optional(),
  status: z.string().optional(),
  remark: z.string().optional()
})

export const dictTypeListSchema = z.object({
  list: z.array(dictTypeResponseSchema),
  total: z.number()
})

export type DictType = z.infer<typeof dictTypeSchema>
export type DictTypeResponse = z.infer<typeof dictTypeResponseSchema>
export type CreateDictTypeInput = z.infer<typeof createDictTypeSchema>
export type UpdateDictTypeInput = z.infer<typeof updateDictTypeSchema>
