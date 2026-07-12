// 设备状态（对应 itam_device.assets_status）
export const DeviceStatus = {
  IN_STOCK: 'in_stock',
  USING: 'using',
  SCRAPPED: 'scrapped',
  REPAIRING: 'repairing'
} as const

export type DeviceStatusType = typeof DeviceStatus[keyof typeof DeviceStatus]

export const DEVICE_STATUS_LABELS: Record<DeviceStatusType, string> = {
  in_stock: '在库',
  using: '使用中',
  scrapped: '已报废',
  repairing: '维修中'
}
