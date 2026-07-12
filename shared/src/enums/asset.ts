// 资产类型（对应 asset_type / itam_categories.category_type）
export const AssetType = {
  DEVICE: 'device',
  ACCESSORY: 'accessory'
} as const

export type AssetTypeType = typeof AssetType[keyof typeof AssetType]

// 分类类型
export const CategoryType = {
  DEVICE: 'device',
  ACCESSORY: 'accessory'
} as const

export type CategoryTypeType = typeof CategoryType[keyof typeof CategoryType]
