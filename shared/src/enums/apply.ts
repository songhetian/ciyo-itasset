// 申请审批状态（对应 itam_apply.status）
export const ApplyStatus = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  COMPLETED: 'completed'
} as const

export type ApplyStatusType = typeof ApplyStatus[keyof typeof ApplyStatus]

export const APPLY_STATUS_LABELS: Record<ApplyStatusType, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已拒绝',
  completed: '已完成'
}

// 申请类型（对应 itam_apply.apply_type）
export const ApplyType = {
  DEVICE: 'device',
  ACCESSORY: 'accessory',
  REPAIR: 'repair'
} as const

export type ApplyTypeType = typeof ApplyType[keyof typeof ApplyType]
