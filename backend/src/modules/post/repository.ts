import type { PrismaClient } from '@prisma/client'
import { BaseRepository } from '../../lib/base-repository.js'
import type { PaginatedResult } from '../../lib/base-repository.js'

export interface PostListQuery {
  pageNum?: number
  pageSize?: number
  postName?: string
  postCode?: string
  status?: string
}

export class PostRepository extends BaseRepository<any> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'post')
  }

  async findAll(params: PostListQuery): Promise<PaginatedResult<any>> {
    const { pageNum, pageSize, postName, postCode, status } = params
    const where: any = {}
    if (postName) {
      where.postName = { contains: postName }
    }
    if (postCode) {
      where.postCode = { contains: postCode }
    }
    if (status) {
      where.status = status
    }
    return this.findMany({
      pageNum,
      pageSize,
      where,
      orderBy: { postSort: 'asc' }
    })
  }
}
