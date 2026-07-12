import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { dictTypeListQuerySchema, createDictTypeSchema, updateDictTypeSchema } from './schema.js'
import { DictTypeService } from './service.js'
import { DictTypeRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function dictTypeRoutes(app: FastifyInstance) {
  const service = new DictTypeService(new DictTypeRepository(prisma))

  app.get('/', { schema: { querystring: dictTypeListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const dictType = await service.getById(id)
      if (!dictType) return reply.fail(404, '字典类型不存在')
      return reply.ok(dictType)
    })

  app.post('/', { schema: { body: createDictTypeSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const dictType = await service.create(data)
      return reply.created(dictType, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateDictTypeSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const dictType = await service.update(id, data)
      if (!dictType) return reply.fail(404, '字典类型不存在')
      return reply.ok(dictType)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '字典类型不存在')
      return reply.ok(null, '删除成功')
    })
}
