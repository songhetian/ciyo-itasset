import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const sysFileListQuerySchema = pageQuerySchema.extend({
  originName: z.string().optional(),
  fileType: z.string().optional(),
  createBy: z.coerce.number().optional()
})

export const sysFileSchema = z.object({
  id: z.number(),
  originName: z.string().nullable(),
  fileName: z.string().nullable(),
  filePath: z.string().nullable(),
  fileSize: z.number().nullable(),
  fileType: z.string().nullable(),
  fileExt: z.string().nullable(),
  bucketName: z.string().nullable(),
  status: z.string(),
  createBy: z.number().nullable(),
  createTime: z.date().or(z.string()).nullable(),
  updateBy: z.number().nullable(),
  updateTime: z.date().or(z.string()).nullable()
})

export const sysFileResponseSchema = sysFileSchema

export const uploadFileSchema = z.object({
  originName: z.string().min(1, '文件名不能为空'),
  fileName: z.string().optional(),
  filePath: z.string().optional(),
  fileSize: z.number().optional(),
  fileType: z.string().optional(),
  fileExt: z.string().optional(),
  bucketName: z.string().optional()
})

export const sysFileListSchema = z.object({
  list: z.array(sysFileResponseSchema),
  total: z.number()
})

export type SysFile = z.infer<typeof sysFileSchema>
export type SysFileResponse = z.infer<typeof sysFileResponseSchema>
export type UploadFileInput = z.infer<typeof uploadFileSchema>
export type SysFileListQuery = z.infer<typeof sysFileListQuerySchema>
