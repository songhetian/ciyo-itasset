export const UserStatus = {
  ACTIVE: '0',
  DISABLED: '1'
} as const

export type UserStatusType = typeof UserStatus[keyof typeof UserStatus]
