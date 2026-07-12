import { BaseRepository, PaginatedResult } from './base-repository.js'

export interface PaginatedListResponse<TDTO> {
  list: TDTO[]
  total: number
  pageNum: number
  pageSize: number
}

export abstract class BaseService<TEntity extends { id: number }, TDTO> {
  constructor(protected repository: BaseRepository<TEntity>) {}

  abstract mapToDTO(entity: TEntity): TDTO

  getList?(query: Record<string, unknown>): Promise<PaginatedListResponse<TDTO>>

  async getById(id: number, include?: Record<string, unknown>): Promise<TDTO | null> {
    const entity = await this.repository.findById(id, include)
    return entity ? this.mapToDTO(entity) : null
  }

  async create(...args: any[]): Promise<TDTO> {
    const entity = await (this.repository.create as any)(...args)
    return this.mapToDTO(entity)
  }

  async update(id: number, ...args: any[]): Promise<TDTO | null> {
    const entity = await (this.repository.update as any)(id, ...args)
    return entity ? this.mapToDTO(entity) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.repository.remove(id)
  }

  /**
   * 通用分页查询模板方法：调用仓库层 findAll，自动 mapToDTO 并返回标准分页结构。
   * 子类只需一行 `return super.getList(params, p => this.repo.findAll(p))` 即可，
   * 消除 9 个模块中重复的 list.map(mapToDTO) boilerplate。
   */
  protected async paginate<TQuery extends { pageNum: number; pageSize: number }>(
    params: TQuery,
    finder: (p: TQuery) => Promise<PaginatedResult<TEntity>>
  ): Promise<PaginatedListResponse<TDTO>> {
    const { list, total } = await finder(params)
    return {
      list: list.map(e => this.mapToDTO(e)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }
}
