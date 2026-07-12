import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const postListQuerySchema = pageQuerySchema.extend({
  postName: z.string().optional(),
  postCode: z.string().optional(),
  status: z.string().optional()
})

export const postSchema = z.object({
  id: z.number(),
  postCode: z.string(),
  postName: z.string(),
  postSort: z.number(),
  level: z.number(),
  leaderPost: z.number(),
  status: z.string(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable(),
  remark: z.string().nullable()
})

export const postResponseSchema = postSchema

export const createPostSchema = z.object({
  postCode: z.string().optional(),
  postName: z.string().min(1, '岗位名称不能为空'),
  postSort: z.number().default(0),
  level: z.number().default(0),
  leaderPost: z.number().default(0),
  status: z.string().default('0'),
  remark: z.string().optional()
})

export const updatePostSchema = z.object({
  postCode: z.string().optional(),
  postName: z.string().optional(),
  postSort: z.number().optional(),
  level: z.number().optional(),
  leaderPost: z.number().optional(),
  status: z.string().optional(),
  remark: z.string().optional()
})

export const postListSchema = z.object({
  list: z.array(postResponseSchema),
  total: z.number()
})

export type Post = z.infer<typeof postSchema>
export type PostResponse = z.infer<typeof postResponseSchema>
export type CreatePostInput = z.infer<typeof createPostSchema>
export type UpdatePostInput = z.infer<typeof updatePostSchema>
