export interface IDeviceRepository {
  findById(id: number): Promise<any | null>
  findByDeviceNo(deviceNo: string): Promise<any | null>
  findByDept(deptId: number, categoryId?: number | null): Promise<any[]>
  updateStatus(id: number, status: string, extra?: any): Promise<any | null>
}

export interface IAccessoryRepository {
  findById(id: number): Promise<any | null>
  findByIds(ids: number[]): Promise<any[]>
}

export interface IModelRepository {
  findById(id: number, include?: Record<string, unknown>): Promise<any | null>
  findAccessoriesByIds(ids: number[]): Promise<any[]>
}
