import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const announcementListQuerySchema = pageQuerySchema.extend({
  title: z.string().optional(),
  sendStatus: z.string().optional(),
  msgCategory: z.string().optional()
})

export const announcementSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string().nullable(),
  startTime: z.date().or(z.string()).nullable(),
  endTime: z.date().or(z.string()).nullable(),
  sender: z.string().nullable(),
  priority: z.string().nullable(),
  msgCategory: z.string().nullable(),
  msgType: z.string().nullable(),
  sendStatus: z.string().nullable(),
  sendTime: z.date().or(z.string()).nullable(),
  cancelTime: z.date().or(z.string()).nullable(),
  delFlag: z.string(),
  userIds: z.string().nullable(),
  busType: z.string().nullable(),
  busId: z.string().nullable(),
  openType: z.string(),
  openPage: z.string().nullable(),
  msgAbstract: z.string().nullable(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable()
})

export const announcementResponseSchema = announcementSchema.omit({ delFlag: true })

export const createAnnouncementSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  content: z.string().optional(),
  startTime: z.string().datetime().optional().nullable(),
  endTime: z.string().datetime().optional().nullable(),
  sender: z.string().optional(),
  priority: z.enum(['L', 'M', 'H']).optional(),
  msgCategory: z.string().optional(),
  msgType: z.string().optional(),
  sendStatus: z.enum(['0', '1', '2']).default('0'),
  userIds: z.string().optional(),
  busType: z.string().optional(),
  busId: z.string().optional(),
  openType: z.string().default('default'),
  openPage: z.string().optional(),
  msgAbstract: z.string().optional()
})

export const updateAnnouncementSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional().nullable(),
  startTime: z.string().datetime().optional().nullable(),
  endTime: z.string().datetime().optional().nullable(),
  sender: z.string().optional().nullable(),
  priority: z.enum(['L', 'M', 'H']).optional(),
  msgCategory: z.string().optional().nullable(),
  msgType: z.string().optional().nullable(),
  sendStatus: z.enum(['0', '1', '2']).optional(),
  userIds: z.string().optional().nullable(),
  busType: z.string().optional().nullable(),
  busId: z.string().optional().nullable(),
  openType: z.string().optional(),
  openPage: z.string().optional().nullable(),
  msgAbstract: z.string().optional().nullable()
})

export const announcementListSchema = z.object({
  list: z.array(announcementResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export type Announcement = z.infer<typeof announcementSchema>
export type AnnouncementResponse = z.infer<typeof announcementResponseSchema>
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>
export type AnnouncementListQuery = z.infer<typeof announcementListQuerySchema>
