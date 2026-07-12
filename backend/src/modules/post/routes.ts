import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { postListQuerySchema, createPostSchema, updatePostSchema } from './schema.js'
import { PostService } from './service.js'
import { PostRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function postRoutes(app: FastifyInstance) {
  const service = new PostService(new PostRepository(prisma))

  app.get('/', { schema: { querystring: postListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const post = await service.getById(id)
      if (!post) return reply.fail(404, '岗位不存在')
      return reply.ok(post)
    })

  app.post('/', { schema: { body: createPostSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const post = await service.create(data)
      return reply.created(post, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updatePostSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const post = await service.update(id, data)
      if (!post) return reply.fail(404, '岗位不存在')
      return reply.ok(post)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '岗位不存在')
      return reply.ok(null, '删除成功')
    })
}
