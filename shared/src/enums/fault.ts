// 故障状态（对应 itam_fault.status）
export const FaultStatus = {
  REPORTED: 'reported',
  PROCESSING: 'processing',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
} as const

export type FaultStatusType = typeof FaultStatus[keyof typeof FaultStatus]

export const FAULT_STATUS_LABELS: Record<FaultStatusType, string> = {
  reported: '已上报',
  processing: '处理中',
  resolved: '已解决',
  closed: '已关闭'
}

// 故障类型（对应 itam_fault.fault_type）
export const FaultType = {
  HARDWARE: 'HARDWARE',
  SOFTWARE: 'SOFTWARE',
  NETWORK: 'NETWORK',
  OTHER: 'OTHER'
} as const

export type FaultTypeType = typeof FaultType[keyof typeof FaultType]
