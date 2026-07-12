import type { DeptResponse, CreateDeptInput, UpdateDeptInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { DeptRepository } from './repository.js'

export class DeptService extends BaseService<any, DeptResponse> {
  constructor(repository: DeptRepository) {
    super(repository)
  }

  async getTree(): Promise<DeptResponse[]> {
    const depts = await (this.repository as DeptRepository).findTree()
    return depts.map(d => this.mapToDTO(d))
  }

  mapToDTO(dept: any): DeptResponse {
    return {
      id: dept.id,
      parentId: dept.parentId,
      ancestors: dept.ancestors,
      deptName: dept.deptName,
      orderNum: dept.orderNum,
      leader: dept.leader ?? null,
      phone: dept.phone ?? null,
      email: dept.email ?? null,
      status: dept.status,
      createTime: dept.createTime
    }
  }
}
