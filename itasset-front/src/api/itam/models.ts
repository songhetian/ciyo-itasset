import request from '@/utils/http'

export interface ModelsEntity extends Api.Common.BaseEntity {
  id?: number
  name: string
  categoryId?: number
  modelNumber: string
  deleted?: number
  categoryName?: string
}

type ModelsList = Api.Common.PaginatedResponse<ModelsEntity>

type ModelsSearchFields = {
  name?: string
  modelNumber?: string
  categoryId?: number
}

type ModelsSearchParams = ModelsSearchFields & Api.Common.CommonSearchParams

/**
 * 获取型号列表
 */
export function pageModels(params: ModelsSearchParams) {
  return request.get<ModelsList>({
    url: '/itam/models/page',
    params
  })
}

/**
 * 获取型号列表（不分页）
 */
export function listModels(params?: ModelsSearchFields) {
  return request.get<ModelsEntity[]>({
    url: '/itam/models/list',
    params
  })
}

/**
 * 获取型号详情
 * @param id
 */
export function getModels(id: number): any {
  return request.get<ModelsEntity>({
    url: `/itam/models/${id}`
  })
}

/**
 * 创建型号
 * @param data
 */
export function addModels(data: Partial<ModelsEntity>) {
  return request.post({
    url: '/itam/models/add',
    data
  })
}

/**
 * 修改型号
 * @param data
 */
export function updateModels(data: Partial<ModelsEntity>) {
  return request.post({
    url: '/itam/models/update',
    data
  })
}

/**
 * 删除型号
 * @param id
 */
export function delModels(id: number | number[]) {
  return request.post({
    url: `/itam/models/delete/${id}`
  })
}

/**
 * 导出型号
 */
export function exportModels(query: ModelsSearchParams) {
  return request.get<Blob>({
    url: '/itam/models/export',
    responseType: 'blob',
    params: query
  })
}
