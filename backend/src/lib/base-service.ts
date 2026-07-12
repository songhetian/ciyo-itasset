import { BaseRepository, PaginatedResult } from './base-repository.js'

export interface PaginatedListResponse<TDTO> {
  list: TDTO[]
  total: number
  pageNum: number
  pageSize: number
}

export abstract class BaseService<
  TEntity extends { id: number },
  TDTO,
  TRepo extends BaseRepository<TEntity> = BaseRepository<TEntity>
> {
  protected repo: TRepo
  constructor(repository: TRepo) {
    this.repo = repository
  }

  /** @deprecated 使用 this.repo 代替 */
  protected get repository(): TRepo {
    return this.repo
  }

  abstract mapToDTO(entity: TEntity): TDTO

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getList?(query: any): Promise<any>

  async getById(id: number, include?: Record<string, unknown>): Promise<TDTO | null> {
    const entity = await this.repo.findById(id, include)
    return entity ? this.mapToDTO(entity) : null
  }

  async create(...args: any[]): Promise<TDTO> {
    const entity = await (this.repo.create as any)(...args)
    return this.mapToDTO(entity)
  }

  async update(id: number, ...args: any[]): Promise<TDTO | null> {
    const entity = await (this.repo.update as any)(id, ...args)
    return entity ? this.mapToDTO(entity) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.repo.remove(id)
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
