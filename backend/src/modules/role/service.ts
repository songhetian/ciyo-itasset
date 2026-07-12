import type { RoleListQuery, RoleListResponse, RoleResponse, CreateRoleInput, UpdateRoleInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { RoleRepository } from './repository.js'

export class RoleService extends BaseService<any, RoleResponse> {
  constructor(repository: RoleRepository) {
    super(repository)
  }

  async getList(params: RoleListQuery): Promise<RoleListResponse> {
    return this.paginate(params, p => (this.repository as RoleRepository).findAll(p))
  }

  async getRolesByUserId(userId: number): Promise<string[]> {
    const roles = await (this.repository as RoleRepository).findByUserId(userId)
    return roles.map(r => r.roleKey)
  }

  async getMenuIdsByRoleId(roleId: number): Promise<number[]> {
    return (this.repository as RoleRepository).getMenuIdsByRoleId(roleId)
  }

  async getDeptIdsByRoleId(roleId: number): Promise<number[]> {
    return (this.repository as RoleRepository).getDeptIdsByRoleId(roleId)
  }

  async assignMenus(roleId: number, menuIds: number[]): Promise<{ roleId: number; menuIds: number[] }> {
    return (this.repository as RoleRepository).assignMenus(roleId, menuIds)
  }

  async assignDepts(roleId: number, deptIds: number[]): Promise<{ roleId: number; deptIds: number[] }> {
    return (this.repository as RoleRepository).assignDepts(roleId, deptIds)
  }

  mapToDTO(role: any): RoleResponse {
    return {
      id: role.id,
      roleName: role.roleName,
      roleKey: role.roleKey,
      status: role.status,
      remark: role.remark ?? null,
      createTime: role.createTime,
      updateTime: role.updateTime
    }
  }
}
