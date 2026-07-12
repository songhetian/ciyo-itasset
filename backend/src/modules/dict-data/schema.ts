import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const dictDataListQuerySchema = pageQuerySchema.extend({
  dictType: z.string().optional(),
  dictLabel: z.string().optional(),
  status: z.string().optional()
})

export const dictDataSchema = z.object({
  id: z.number(),
  dictSort: z.number(),
  dictLabel: z.string(),
  dictValue: z.string(),
  dictType: z.string(),
  cssClass: z.string().nullable(),
  listClass: z.string().nullable(),
  isDefault: z.string(),
  status: z.string(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable(),
  remark: z.string().nullable()
})

export const dictDataResponseSchema = dictDataSchema

export const createDictDataSchema = z.object({
  dictSort: z.number().optional(),
  dictLabel: z.string().min(1, '字典标签不能为空'),
  dictValue: z.string().min(1, '字典键值不能为空'),
  dictType: z.string().min(1, '字典类型不能为空'),
  cssClass: z.string().optional(),
  listClass: z.string().optional(),
  isDefault: z.string().optional(),
  status: z.string().optional(),
  remark: z.string().optional()
})

export const updateDictDataSchema = z.object({
  dictSort: z.number().optional(),
  dictLabel: z.string().optional(),
  dictValue: z.string().optional(),
  dictType: z.string().optional(),
  cssClass: z.string().optional(),
  listClass: z.string().optional(),
  isDefault: z.string().optional(),
  status: z.string().optional(),
  remark: z.string().optional()
})

export const dictDataListSchema = z.object({
  list: z.array(dictDataResponseSchema),
  total: z.number()
})

export type DictData = z.infer<typeof dictDataSchema>
export type DictDataResponse = z.infer<typeof dictDataResponseSchema>
export type CreateDictDataInput = z.infer<typeof createDictDataSchema>
export type UpdateDictDataInput = z.infer<typeof updateDictDataSchema>
