import type { PrismaClient, User, Prisma } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { UserListQuery, CreateUserInput, UpdateUserInput } from './schema.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export class UserRepository extends BaseRepository<User> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'user', { field: 'delFlag', activeValue: '0', removedValue: '1' })
  }

  async findAll(params: UserListQuery): Promise<PaginatedResult<User>> {
    const { pageNum, pageSize, keyword, deptId, status } = params
    const where: Prisma.UserWhereInput = { delFlag: '0' }
    if (keyword) {
      where.OR = [
        { userName: { contains: keyword } },
        { nickName: { contains: keyword } }
      ]
    }
    if (deptId !== undefined) where.deptId = deptId
    if (status !== undefined && status !== '') {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { createTime: 'desc' }
    }) as Promise<PaginatedResult<User>>
  }

  async findByUsername(userName: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { userName, delFlag: '0' }
    })
  }
}
