// 资产分配状态（对应 itam_allocations.status）
export const AllocationStatus = {
  RESERVED: 'reserved',
  ACTIVE: 'active',
  RETURNED: 'returned'
} as const

export type AllocationStatusType = typeof AllocationStatus[keyof typeof AllocationStatus]

export const ALLOCATION_STATUS_LABELS: Record<AllocationStatusType, string> = {
  reserved: '预约/规划',
  active: '占用中',
  returned: '已归还'
}

// 分配对象类型（对应 itam_allocations.owner_type）
export const OwnerType = {
  USER: 'user',
  LOCATION: 'location',
  ASSET: 'asset'
} as const

export type OwnerTypeType = typeof OwnerType[keyof typeof OwnerType]
