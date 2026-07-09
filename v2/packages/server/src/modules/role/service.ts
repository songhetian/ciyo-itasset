import type { RoleListQuery, RoleListResponse, RoleResponse, CreateRoleInput, UpdateRoleInput } from './schema.js'
import { RoleRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export class RoleService {
  private roleRepository: RoleRepository

  constructor() {
    this.roleRepository = new RoleRepository(prisma as any)
  }

  async getList(params: RoleListQuery): Promise<RoleListResponse> {
    const { list, total } = await this.roleRepository.findAll(params)
    return {
      list: list.map(r => this.toResponse(r)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<RoleResponse | null> {
    const role = await this.roleRepository.findById(id)
    return role ? this.toResponse(role) : null
  }

  async create(input: CreateRoleInput): Promise<RoleResponse> {
    const role = await this.roleRepository.create(input)
    return this.toResponse(role)
  }

  async update(id: number, input: UpdateRoleInput): Promise<RoleResponse | null> {
    const role = await this.roleRepository.update(id, input)
    return role ? this.toResponse(role) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.roleRepository.remove(id)
  }

  async getRolesByUserId(userId: number): Promise<string[]> {
    const roles = await this.roleRepository.findByUserId(userId)
    return roles.map(r => r.roleCode)
  }

  private toResponse(role: any): RoleResponse {
    return {
      id: role.id,
      roleName: role.roleName,
      roleCode: role.roleCode,
      status: role.status,
      remark: role.remark ?? null,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt
    }
  }
}
