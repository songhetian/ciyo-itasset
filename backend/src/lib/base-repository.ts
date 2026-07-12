import { PrismaClient, Prisma } from '@prisma/client'
import { getOffsetPagination } from './pagination.js'

export interface PaginatedResult<T> {
  list: T[]
  total: number
  pageNum: number
  pageSize: number
}

export interface SoftDeleteConfig {
  field: string
  activeValue: unknown
  removedValue: unknown
}

export abstract class BaseRepository<TEntity extends { id: number }> {
  constructor(
    protected prisma: PrismaClient,
    protected tableName: string,
    protected softDelete?: SoftDeleteConfig
  ) {}

  protected get delegate(): any {
    return (this.prisma as any)[this.tableName]
  }

  protected buildWhere(where?: Record<string, unknown>): Record<string, unknown> {
    const base = { ...where }
    if (this.softDelete) {
      base[this.softDelete.field] = this.softDelete.activeValue
    }
    return base
  }

  async findMany(params: {
    pageNum?: number
    pageSize?: number
    where?: Record<string, unknown>
    include?: Record<string, unknown>
    orderBy?: Record<string, 'asc' | 'desc'>
  }): Promise<PaginatedResult<TEntity>> {
    const pageNum = params.pageNum ?? 1
    const pageSize = params.pageSize ?? 10
    const where = this.buildWhere(params.where)
    const { skip, take } = getOffsetPagination({ pageNum, pageSize })

    const [list, total] = await this.prisma.$transaction([
      this.delegate.findMany({
        where,
        skip,
        take,
        orderBy: params.orderBy || { createTime: 'desc' },
        include: params.include
      }),
      this.delegate.count({ where })
    ])

    return { list, total, pageNum, pageSize }
  }

  async findById(id: number, include?: Record<string, unknown>): Promise<TEntity | null> {
    return this.delegate.findUnique({
      where: this.buildWhere({ id }),
      include
    })
  }

  async create(data: Record<string, unknown>, include?: Record<string, unknown>): Promise<TEntity> {
    return this.delegate.create({ data, include })
  }

  async update(id: number, data: Record<string, unknown>, include?: Record<string, unknown>): Promise<TEntity | null> {
    try {
      return await this.delegate.update({ where: { id }, data, include })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return null
      }
      throw error
    }
  }

  async remove(id: number): Promise<boolean> {
    try {
      if (this.softDelete) {
        await this.delegate.update({
          where: { id },
          data: { [this.softDelete.field]: this.softDelete.removedValue }
        })
      } else {
        await this.delegate.delete({ where: { id } })
      }
      return true
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return false
      }
      throw error
    }
  }
}
