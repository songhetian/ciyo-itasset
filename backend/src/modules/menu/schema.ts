import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const menuListQuerySchema = pageQuerySchema.extend({
  status: z.string().optional()
})

export const menuResponseSchema = z.object({
  id: z.number(),
  menuName: z.string(),
  parentId: z.number(),
  orderNum: z.number(),
  path: z.string(),
  component: z.string(),
  query: z.string(),
  isFrame: z.string(),
  isCache: z.string(),
  menuType: z.string(),
  visible: z.string(),
  status: z.string(),
  perms: z.string(),
  icon: z.string(),
  remark: z.string().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateTime: z.date().or(z.string()).nullable()
})

export const menuTreeResponseSchema = z.object({
  id: z.number(),
  menuName: z.string(),
  parentId: z.number(),
  orderNum: z.number(),
  path: z.string(),
  component: z.string(),
  menuType: z.string(),
  status: z.string(),
  perms: z.string(),
  icon: z.string(),
  children: z.array(z.any()).optional()
})

export const createMenuSchema = z.object({
  menuName: z.string().min(1).max(50),
  parentId: z.number().int().default(0),
  orderNum: z.number().int().default(0),
  path: z.string().max(200).default(''),
  component: z.string().max(255).default(''),
  query: z.string().max(255).default(''),
  isFrame: z.string().max(1).default('1'),
  isCache: z.string().max(1).default('0'),
  menuType: z.string().max(1),
  visible: z.string().max(1).default('0'),
  status: z.string().max(1).default('0'),
  perms: z.string().max(100).default(''),
  icon: z.string().max(100).default(''),
  remark: z.string().max(500).optional().nullable()
})

export const updateMenuSchema = z.object({
  menuName: z.string().min(1).max(50).optional(),
  parentId: z.number().int().optional(),
  orderNum: z.number().int().optional(),
  path: z.string().max(200).optional(),
  component: z.string().max(255).optional(),
  query: z.string().max(255).optional(),
  isFrame: z.string().max(1).optional(),
  isCache: z.string().max(1).optional(),
  menuType: z.string().max(1).optional(),
  visible: z.string().max(1).optional(),
  status: z.string().max(1).optional(),
  perms: z.string().max(100).optional(),
  icon: z.string().max(100).optional(),
  remark: z.string().max(500).optional().nullable()
})

export type MenuListQuery = z.infer<typeof menuListQuerySchema>
export type MenuResponse = z.infer<typeof menuResponseSchema>
export type CreateMenuInput = z.infer<typeof createMenuSchema>
export type UpdateMenuInput = z.infer<typeof updateMenuSchema>
