// 设备升级操作类型（对应 itam_device_upgrades.operation_type）
export const OperationType = {
  UPGRADE: 'upgrade',
  INSTALL: 'install',
  UNINSTALL: 'uninstall',
  REPLACE: 'replace'
} as const

export type OperationTypeType = typeof OperationType[keyof typeof OperationType]

// 操作日志业务类型（对应 sys_oper_log.business_type）
export const BusinessType = {
  OTHER: 0,
  INSERT: 1,
  UPDATE: 2,
  DELETE: 3,
  GRANT: 4,
  EXPORT: 5,
  IMPORT: 6,
  FORCE: 7,
  GENCODE: 8,
  CLEAN: 9
} as const

export type BusinessTypeType = typeof BusinessType[keyof typeof BusinessType]
