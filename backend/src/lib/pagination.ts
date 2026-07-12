export interface PaginationParams {
  pageNum: number
  pageSize: number
}

export interface PaginationOffset {
  skip: number
  take: number
}

export function getOffsetPagination(params: PaginationParams): PaginationOffset {
  return {
    skip: (params.pageNum - 1) * params.pageSize,
    take: params.pageSize
  }
}

// 预留：当数据量大时切换为游标分页（当前阈值：前 1000 条使用 OFFSET）
export function shouldUseCursor(pageNum: number, pageSize: number): boolean {
  return pageNum * pageSize > 1000
}
