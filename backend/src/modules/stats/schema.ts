import { z } from 'zod'

export const statsResponseSchema = z.object({
  deviceTotal: z.number(),
  deviceByStatus: z.object({
    in_stock: z.number(),
    in_use: z.number(),
    maintenance: z.number(),
    scrapped: z.number()
  }),
  accessoryTotal: z.number(),
  accessoryLowStock: z.number(),
  pendingFailures: z.number(),
  processingMaintenance: z.number(),
  recentUpgrades7Days: z.number(),
  recentUpgrades30Days: z.number()
})

export type StatsResponse = z.infer<typeof statsResponseSchema>
