import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { CreateDeptInput, UpdateDeptInput } from './schema.js'

export class DeptRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'dept', { field: 'delFlag', activeValue: '0', removedValue: '1' })
  }

  async findTree(): Promise<any[]> {
    return this.delegate.findMany({
      where: this.buildWhere(),
      orderBy: { orderNum: 'asc' }
    })
  }

  async create(data: CreateDeptInput): Promise<any> {
    const ancestors = data.parentId === 0
      ? '0'
      : await this.buildAncestors(data.parentId)

    return super.create({
      parentId: data.parentId,
      ancestors,
      deptName: data.deptName,
      orderNum: data.orderNum,
      leader: data.leader ?? null,
      phone: data.phone ?? null,
      email: data.email ?? null,
      status: data.status
    })
  }

  async update(id: number, data: UpdateDeptInput): Promise<any | null> {
    const updateData: any = {}
    if (data.deptName !== undefined) updateData.deptName = data.deptName
    if (data.orderNum !== undefined) updateData.orderNum = data.orderNum
    if (data.leader !== undefined) updateData.leader = data.leader
    if (data.phone !== undefined) updateData.phone = data.phone
    if (data.email !== undefined) updateData.email = data.email
    if (data.status !== undefined) updateData.status = data.status

    if (data.parentId !== undefined && data.parentId !== 0) {
      updateData.parentId = data.parentId
      updateData.ancestors = await this.buildAncestors(data.parentId)
    }

    return super.update(id, updateData)
  }

  private async buildAncestors(parentId: number): Promise<string> {
    const parent = await this.delegate.findUnique({
      where: this.buildWhere({ id: parentId })
    })
    return parent ? `${parent.ancestors},${parentId}` : '0'
  }
}
