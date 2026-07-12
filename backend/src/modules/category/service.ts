import type { CategoryListQuery, CategoryListResponse, CategoryResponse, CreateCategoryInput, UpdateCategoryInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import { generateCode } from '../../lib/code-generator.js'
import type { CategoryRepository } from './repository.js'

export class CategoryService extends BaseService<any, CategoryResponse> {
  constructor(repository: CategoryRepository) {
    super(repository)
  }

  async getList(params: CategoryListQuery): Promise<CategoryListResponse> {
    return this.paginate(params, p => (this.repository as CategoryRepository).findAll(p))
  }

  async getTree(categoryType?: string): Promise<CategoryResponse[]> {
    const categories = await (this.repository as CategoryRepository).findTree(categoryType)
    return categories.map(c => this.mapToDTO(c))
  }

  async create(input: CreateCategoryInput): Promise<CategoryResponse> {
    let code = input.code
    if (!code) {
      code = await generateCode('category', 'CAT')
    }
    return super.create({ ...input, code })
  }

  mapToDTO(category: any): CategoryResponse {
    return {
      id: category.id,
      name: category.name,
      code: category.code ?? null,
      parentId: category.parentId ?? null,
      categoryType: category.categoryType,
      createTime: category.createTime,
      updateTime: category.updateTime ?? null
    }
  }
}
