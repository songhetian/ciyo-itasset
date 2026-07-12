import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { customFieldListQuerySchema, createCustomFieldSchema, updateCustomFieldSchema } from './schema.js'
import { CustomFieldService } from './service.js'
import { CustomFieldRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function customFieldRoutes(app: FastifyInstance) {
  const service = new CustomFieldService(new CustomFieldRepository(prisma))

  app.get('/', { schema: { querystring: customFieldListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const item = await service.getById(id)
      if (!item) return reply.fail(404, '自定义字段不存在')
      return reply.ok(item)
    })

  app.post('/', { schema: { body: createCustomFieldSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const item = await service.create(data)
      return reply.created(item, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateCustomFieldSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const item = await service.update(id, data)
      if (!item) return reply.fail(404, '自定义字段不存在')
      return reply.ok(item)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '自定义字段不存在')
      return reply.ok(null, '删除成功')
    })
}
