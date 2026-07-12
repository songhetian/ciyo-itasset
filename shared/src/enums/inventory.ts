// 盘点任务状态（对应 itam_inventory.status）
export const InventoryStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed'
} as const

export type InventoryStatusType = typeof InventoryStatus[keyof typeof InventoryStatus]

export const INVENTORY_STATUS_LABELS: Record<InventoryStatusType, string> = {
  pending: '待开始',
  in_progress: '进行中',
  completed: '已完成'
}

// 盘点明细结果（对应 itam_inventory_items.result）
export const InventoryResult = {
  PENDING: 'pending',
  NORMAL: 'normal',
  SHORTAGE: 'shortage',
  SURPLUS: 'surplus'
} as const

export type InventoryResultType = typeof InventoryResult[keyof typeof InventoryResult]

export const INVENTORY_RESULT_LABELS: Record<InventoryResultType, string> = {
  pending: '待盘点',
  normal: '正常',
  shortage: '盘亏',
  surplus: '盘盈'
}
