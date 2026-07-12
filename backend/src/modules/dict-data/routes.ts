import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { dictDataListQuerySchema, createDictDataSchema, updateDictDataSchema } from './schema.js'
import { DictDataService } from './service.js'
import { DictDataRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function dictDataRoutes(app: FastifyInstance) {
  const service = new DictDataService(new DictDataRepository(prisma))

  app.get('/', { schema: { querystring: dictDataListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/type/:dictType', { schema: { params: z.object({ dictType: z.string() }) } },
    async (request, reply) => {
      const { dictType } = request.params as { dictType: string }
      const list = await service.getByDictType(dictType)
      return reply.ok(list)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const dictData = await service.getById(id)
      if (!dictData) return reply.fail(404, '字典数据不存在')
      return reply.ok(dictData)
    })

  app.post('/', { schema: { body: createDictDataSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const dictData = await service.create(data)
      return reply.created(dictData, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateDictDataSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const dictData = await service.update(id, data)
      if (!dictData) return reply.fail(404, '字典数据不存在')
      return reply.ok(dictData)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '字典数据不存在')
      return reply.ok(null, '删除成功')
    })
}
