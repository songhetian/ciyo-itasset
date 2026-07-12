import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { RoleListQuery, CreateRoleInput, UpdateRoleInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export class RoleRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'role', { field: 'delFlag', activeValue: '0', removedValue: '1' })
  }

  async findAll(params: RoleListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, status } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { roleName: { contains: keyword } },
        { roleKey: { contains: keyword } }
      ]
    }
    if (status !== undefined && status !== null) {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    })
  }

  async findByCode(roleKey: string): Promise<any | null> {
    return this.delegate.findUnique({
      where: this.buildWhere({ roleKey })
    })
  }

  async findByUserId(userId: number): Promise<any[]> {
    const userRoles = await this.prisma.userRole.findMany({
      where: { userId }
    })
    const roleIds = userRoles.map(ur => ur.roleId)
    if (roleIds.length === 0) return []
    return this.prisma.role.findMany({
      where: { id: { in: roleIds }, delFlag: '0' }
    })
  }

  async getMenuIdsByRoleId(roleId: number): Promise<number[]> {
    const roleMenus = await this.prisma.roleMenu.findMany({
      where: { roleId },
      select: { menuId: true }
    })
    return roleMenus.map(rm => rm.menuId)
  }

  async getDeptIdsByRoleId(roleId: number): Promise<number[]> {
    const roleDepts = await this.prisma.roleDept.findMany({
      where: { roleId },
      select: { deptId: true }
    })
    return roleDepts.map(rd => rd.deptId)
  }

  async assignMenus(roleId: number, menuIds: number[]): Promise<{ roleId: number; menuIds: number[] }> {
    await this.prisma.roleMenu.deleteMany({ where: { roleId } })
    if (menuIds.length > 0) {
      await this.prisma.roleMenu.createMany({
        data: menuIds.map(menuId => ({ roleId, menuId }))
      })
    }
    return { roleId, menuIds }
  }

  async assignDepts(roleId: number, deptIds: number[]): Promise<{ roleId: number; deptIds: number[] }> {
    await this.prisma.roleDept.deleteMany({ where: { roleId } })
    if (deptIds.length > 0) {
      await this.prisma.roleDept.createMany({
        data: deptIds.map(deptId => ({ roleId, deptId }))
      })
    }
    return { roleId, deptIds }
  }
}
