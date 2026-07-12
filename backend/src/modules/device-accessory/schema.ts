import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const deviceAccessoryListQuerySchema = pageQuerySchema.extend({
  deviceId: z.coerce.number().int().optional(),
  accessoryId: z.coerce.number().int().optional()
})

export const deviceAccessoryResponseSchema = z.object({
  id: z.number(),
  deviceId: z.number(),
  accessoryId: z.number(),
  quantity: z.number(),
  device: z.object({
    id: z.number(),
    name: z.string(),
    deviceNo: z.string()
  }).optional(),
  accessory: z.object({
    id: z.number(),
    name: z.string(),
    specifications: z.string().nullable()
  }).optional(),
  createTime: z.date().or(z.string()),
  updateTime: z.date().or(z.string()).nullable()
})

export const deviceAccessoryListResponseSchema = z.object({
  list: z.array(deviceAccessoryResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createDeviceAccessorySchema = z.object({
  deviceId: z.number().int().positive(),
  accessoryId: z.number().int().positive(),
  quantity: z.number().int().min(1).default(1)
})

export const updateDeviceAccessorySchema = z.object({
  quantity: z.number().int().min(1).optional()
})

export type DeviceAccessoryListQuery = z.infer<typeof deviceAccessoryListQuerySchema>
export type DeviceAccessoryResponse = z.infer<typeof deviceAccessoryResponseSchema>
export type DeviceAccessoryListResponse = z.infer<typeof deviceAccessoryListResponseSchema>
export type CreateDeviceAccessoryInput = z.infer<typeof createDeviceAccessorySchema>
export type UpdateDeviceAccessoryInput = z.infer<typeof updateDeviceAccessorySchema>