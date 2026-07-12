import type { PrismaClient } from '@prisma/client'
import type { LoginLogListQuery } from './schema.js'

export class LoginLogRepository {
  constructor(private prisma: PrismaClient) {}

  async findPage(params: LoginLogListQuery): Promise<{ list: any[]; total: number; pageNum: number; pageSize: number }> {
    const { pageNum = 1, pageSize = 10, userName, status } = params
    const where: any = {}
    if (userName !== undefined && userName !== '') where.userName = { contains: userName }
    if (status !== undefined && status !== '') where.status = status

    const [list, total] = await Promise.all([
      this.prisma.logininfor.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { loginTime: 'desc' }
      }),
      this.prisma.logininfor.count({ where })
    ])

    return { list, total, pageNum, pageSize }
  }

  async clearAll(): Promise<number> {
    const result = await this.prisma.logininfor.deleteMany({})
    return result.count
  }
}
