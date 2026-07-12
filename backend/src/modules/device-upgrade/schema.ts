import { z } from 'zod'
import { pageQuerySchema } from '@ciyo/shared'

export const deviceUpgradeListQuerySchema = pageQuerySchema.extend({
  deviceId: z.coerce.number().int().optional(),
  operationType: z.string().optional()
})

export const deviceUpgradeResponseSchema = z.object({
  id: z.number(),
  deviceId: z.number(),
  accessoryId: z.number(),
  operationType: z.string(),
  originalAccessoryId: z.number().nullable(),
  quantity: z.number(),
  note: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()).nullable()
})

export const deviceUpgradeListResponseSchema = z.object({
  list: z.array(deviceUpgradeResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createDeviceUpgradeSchema = z.object({
  deviceId: z.number().int().positive(),
  accessoryId: z.number().int().positive(),
  operationType: z.enum(['ADD', 'REPLACE', 'REMOVE']),
  originalAccessoryId: z.number().int().positive().optional().nullable(),
  quantity: z.number().int().min(1).default(1),
  note: z.string().max(255).optional().nullable()
})

export type DeviceUpgradeListQuery = z.infer<typeof deviceUpgradeListQuerySchema>
export type DeviceUpgradeResponse = z.infer<typeof deviceUpgradeResponseSchema>
export type DeviceUpgradeListResponse = z.infer<typeof deviceUpgradeListResponseSchema>
export type CreateDeviceUpgradeInput = z.infer<typeof createDeviceUpgradeSchema>
