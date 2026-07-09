import type { PrismaClient } from '@prisma/client'
import type { RoleListQuery, CreateRoleInput, UpdateRoleInput } from './schema.js'

export interface PaginatedResult<T> {
  list: T[]
  total: number
}

export class RoleRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: RoleListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, keyword, status } = params
    const where: any = {}

    if (keyword) {
      where.OR = [
        { roleName: { contains: keyword } },
        { roleCode: { contains: keyword } }
      ]
    }
    if (status !== undefined && status !== null) {
      where.status = status
    }

    const [list, total] = await this.prisma.$transaction([
      (this.prisma as any).role.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      }),
      (this.prisma as any).role.count({ where })
    ])

    return { list, total }
  }

  async findById(id: number): Promise<any | null> {
    return (this.prisma as any).role.findUnique({ where: { id } })
  }

  async findByCode(roleCode: string): Promise<any | null> {
    return (this.prisma as any).role.findUnique({ where: { roleCode } })
  }

  async create(data: CreateRoleInput): Promise<any> {
    return (this.prisma as any).role.create({ data })
  }

  async update(id: number, data: UpdateRoleInput): Promise<any | null> {
    const role = await this.findById(id)
    if (!role) return null
    return (this.prisma as any).role.update({ where: { id }, data })
  }

  async remove(id: number): Promise<boolean> {
    const role = await this.findById(id)
    if (!role) return false
    await (this.prisma as any).role.delete({ where: { id } })
    return true
  }

  async findByUserId(userId: number): Promise<any[]> {
    const userRoles = await (this.prisma as any).userRole.findMany({
      where: { userId },
      include: { role: true }
    })
    return userRoles.map((ur: any) => ur.role)
  }
}
