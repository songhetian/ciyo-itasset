import { z } from 'zod'

export const deviceAccessoryResponseSchema = z.object({
  id: z.number(),
  accessoryId: z.number(),
  quantity: z.number(),
  accessory: z.object({
    id: z.number(),
    name: z.string(),
    assetNumber: z.string(),
    specifications: z.string().nullable()
  })
})

export const deviceListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  modelId: z.coerce.number().int().optional(),
  categoryId: z.coerce.number().int().optional(),
  assetStatus: z.string().optional(),
  deptId: z.coerce.number().int().optional()
})

export const deviceResponseSchema = z.object({
  id: z.number(),
  deviceNo: z.string(),
  name: z.string(),
  serial: z.string().nullable(),
  modelId: z.number(),
  modelName: z.string(),
  categoryId: z.number(),
  assetStatus: z.string(),
  purchaseDate: z.date().or(z.string()).nullable(),
  warrantyDate: z.date().or(z.string()).nullable(),
  assignedTo: z.number().nullable(),
  deptId: z.number().nullable(),
  description: z.string().nullable(),
  accessories: z.array(deviceAccessoryResponseSchema).optional(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const deviceListResponseSchema = z.object({
  list: z.array(deviceResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createDeviceSchema = z.object({
  deviceNo: z.string().min(2).max(50),
  name: z.string().min(2).max(200),
  serial: z.string().optional().nullable(),
  modelId: z.number().int(),
  categoryId: z.number().int(),
  purchaseDate: z.string().optional().nullable(),
  warrantyDate: z.string().optional().nullable(),
  description: z.string().optional().nullable()
})

export const updateDeviceSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  serial: z.string().optional().nullable(),
  categoryId: z.number().int().optional(),
  description: z.string().optional().nullable(),
  assetStatus: z.string().optional()
})

export const allocateDeviceSchema = z.object({
  userId: z.number().int(),
  deptId: z.number().int().optional()
})

export const scrapDeviceSchema = z.object({
  reason: z.string().optional().nullable()
})

export const upgradeDeviceSchema = z.object({
  operationType: z.enum(['ADD', 'REPLACE', 'REMOVE']),
  accessoryId: z.number().int(),
  quantity: z.number().int().min(1).default(1),
  originalAccessoryId: z.number().int().optional(),
  note: z.string().optional().nullable()
})

export type DeviceListQuery = z.infer<typeof deviceListQuerySchema>
export type DeviceResponse = z.infer<typeof deviceResponseSchema>
export type DeviceListResponse = z.infer<typeof deviceListResponseSchema>
export type CreateDeviceInput = z.infer<typeof createDeviceSchema>
export type UpdateDeviceInput = z.infer<typeof updateDeviceSchema>
export type AllocateDeviceInput = z.infer<typeof allocateDeviceSchema>
export type ScrapDeviceInput = z.infer<typeof scrapDeviceSchema>
export type UpgradeDeviceInput = z.infer<typeof upgradeDeviceSchema>
