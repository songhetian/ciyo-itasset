import { z } from 'zod'

// 标准分页查询参数（对应 domain.md 第3.3章 pageNum/pageSize）
export const pageQuerySchema = z.object({
  pageNum: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional()
})

export type PageQuery = z.infer<typeof pageQuerySchema>
