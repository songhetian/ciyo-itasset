import type { PrismaClient, User } from '@prisma/client'
import type { UserListQuery, CreateUserInput, UpdateUserInput } from './schema.js'

export interface PaginatedResult<T> {
  list: T[]
  total: number
}

export class UserRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(params: UserListQuery): Promise<PaginatedResult<User>> {
    const { pageNum, pageSize, keyword, status } = params

    const where: any = {}
    if (keyword) {
      where.OR = [
        { userName: { contains: keyword } },
        { nickName: { contains: keyword } }
      ]
    }
    if (status !== undefined && status !== null) {
      where.status = status
    }

    const [list, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.user.count({ where })
    ])

    return { list, total }
  }

  async findByUsername(userName: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { userName }
    })
  }

  async findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id }
    })
  }

  async create(data: CreateUserInput): Promise<User> {
    return this.prisma.user.create({ data })
  }

  async update(id: number, data: UpdateUserInput): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } })
    if (!user) return null
    return this.prisma.user.update({ where: { id }, data })
  }

  async remove(id: number): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id } })
    if (!user) return false
    await this.prisma.user.delete({ where: { id } })
    return true
  }
}
