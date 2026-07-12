import { z } from 'zod'

export const deptResponseSchema = z.object({
  id: z.number(),
  parentId: z.number(),
  ancestors: z.string(),
  deptName: z.string(),
  orderNum: z.number(),
  leader: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  status: z.string(),
  createTime: z.date().or(z.string()).nullable()
})

export const createDeptSchema = z.object({
  parentId: z.number().default(0),
  deptName: z.string().min(1).max(30),
  orderNum: z.number().default(0),
  leader: z.string().max(20).optional().nullable(),
  phone: z.string().max(11).optional().nullable(),
  email: z.string().max(50).optional().nullable(),
  status: z.string().default('0')
})

export const updateDeptSchema = z.object({
  parentId: z.number().optional(),
  deptName: z.string().min(1).max(30).optional(),
  orderNum: z.number().optional(),
  leader: z.string().max(20).optional().nullable(),
  phone: z.string().max(11).optional().nullable(),
  email: z.string().max(50).optional().nullable(),
  status: z.string().optional()
})

export type DeptResponse = z.infer<typeof deptResponseSchema>
export type CreateDeptInput = z.infer<typeof createDeptSchema>
export type UpdateDeptInput = z.infer<typeof updateDeptSchema>
