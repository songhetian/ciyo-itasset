import { z } from 'zod'

export const stocktakeItemListSchema = z.object({
  id: z.number(),
  stocktakeId: z.number(),
  assetId: z.number(),
  deviceNo: z.string().nullable(),
  deviceName: z.string().nullable(),
  status: z.string(),
  scannedBy: z.number().nullable(),
  scannedAt: z.date().or(z.string()).nullable()
})

export const stocktakeListQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional(),
  deptId: z.coerce.number().int().optional(),
  status: z.string().optional()
})

export const stocktakeResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  deptId: z.number().nullable(),
  deptName: z.string().nullable(),
  categoryId: z.number().nullable(),
  status: z.string(),
  managerId: z.number().nullable(),
  managerName: z.string().nullable(),
  startDate: z.date().or(z.string()).nullable(),
  endDate: z.date().or(z.string()).nullable(),
  items: z.array(stocktakeItemListSchema).optional(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export const stocktakeListResponseSchema = z.object({
  list: z.array(stocktakeResponseSchema),
  total: z.number(),
  pageNum: z.number(),
  pageSize: z.number()
})

export const createStocktakeSchema = z.object({
  name: z.string().min(2).max(255),
  deptId: z.number().int(),
  categoryId: z.number().int().optional().nullable(),
  managerId: z.number().int(),
  startDate: z.string(),
  endDate: z.string().optional().nullable()
})

export const scanDeviceSchema = z.object({
  deviceNo: z.string().min(2).max(50)
})

export type StocktakeListQuery = z.infer<typeof stocktakeListQuerySchema>
export type StocktakeResponse = z.infer<typeof stocktakeResponseSchema>
export type StocktakeListResponse = z.infer<typeof stocktakeListResponseSchema>
export type CreateStocktakeInput = z.infer<typeof createStocktakeSchema>
export type ScanDeviceInput = z.infer<typeof scanDeviceSchema>
