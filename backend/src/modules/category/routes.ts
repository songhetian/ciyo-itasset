import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { categoryListQuerySchema, createCategorySchema, updateCategorySchema } from './schema.js'
import { CategoryService } from './service.js'
import { CategoryRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function categoryRoutes(app: FastifyInstance) {
  const service = new CategoryService(new CategoryRepository(prisma))

  app.get('/', { schema: { querystring: categoryListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/tree', async (request, reply) => {
    const categoryType = (request.query as any)?.categoryType
    const tree = await service.getTree(categoryType)
    return reply.ok(tree)
  })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const category = await service.getById(id)
      if (!category) return reply.fail(404, '分类不存在')
      return reply.ok(category)
    })

  app.post('/', { schema: { body: createCategorySchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const category = await service.create(data)
      return reply.created(category, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateCategorySchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const category = await service.update(id, data)
      if (!category) return reply.fail(404, '分类不存在')
      return reply.ok(category)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '分类不存在')
      return reply.ok(null, '删除成功')
    })
}
