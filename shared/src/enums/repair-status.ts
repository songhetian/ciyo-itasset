// 维修状态（对应 itam_repair.status）
export const RepairStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
} as const

export type RepairStatusType = typeof RepairStatus[keyof typeof RepairStatus]

export const REPAIR_STATUS_LABELS: Record<RepairStatusType, string> = {
  pending: '待处理',
  in_progress: '维修中',
  completed: '已完成',
  cancelled: '已取消'
}

// 维修类型（对应 itam_repair.repair_type）
export const RepairType = {
  HARDWARE: 'HARDWARE',
  SOFTWARE: 'SOFTWARE',
  NETWORK: 'NETWORK',
  OTHER: 'OTHER'
} as const

export type RepairTypeType = typeof RepairType[keyof typeof RepairType]
