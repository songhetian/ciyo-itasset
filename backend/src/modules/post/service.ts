import type { PostResponse, CreatePostInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { PostRepository, PostListQuery } from './repository.js'
import { generateCode } from '../../lib/code-generator.js'

export interface PostListResponse {
  list: PostResponse[]
  total: number
}

export class PostService extends BaseService<any, PostResponse> {
  constructor(repository: PostRepository) {
    super(repository)
  }

  async getList(params: PostListQuery): Promise<PostListResponse> {
    const result = await (this.repository as PostRepository).findAll(params)
    return {
      list: result.list.map(p => this.mapToDTO(p)),
      total: result.total
    }
  }

  async create(data: CreatePostInput & { createBy?: number }): Promise<PostResponse> {
    let postCode = data.postCode
    if (!postCode) {
      postCode = await generateCode('post', 'POST')
    }
    const created = await this.repository.create({
      ...data,
      postCode,
      createTime: new Date()
    })
    return this.mapToDTO(created)
  }

  mapToDTO(post: any): PostResponse {
    return {
      id: post.id,
      postCode: post.postCode,
      postName: post.postName,
      postSort: post.postSort,
      level: post.level,
      leaderPost: post.leaderPost,
      status: post.status,
      createTime: post.createTime ?? null,
      updateTime: post.updateTime ?? null,
      createBy: post.createBy ?? null,
      updateBy: post.updateBy ?? null,
      remark: post.remark ?? null
    }
  }
}
