import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { modelAccessoryListQuerySchema, createModelAccessorySchema, updateModelAccessorySchema } from './schema.js'
import { ModelAccessoryService } from './service.js'
import { ModelAccessoryRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function modelAccessoryRoutes(app: FastifyInstance) {
  const service = new ModelAccessoryService(new ModelAccessoryRepository(prisma))

  app.get('/', { schema: { querystring: modelAccessoryListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const modelAccessory = await service.getById(id, {
        model: { select: { id: true, name: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      })
      if (!modelAccessory) return reply.fail(404, '型号配件关联不存在')
      return reply.ok(modelAccessory)
    })

  app.post('/', { schema: { body: createModelAccessorySchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const modelAccessory = await service.create(data, {
        model: { select: { id: true, name: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      })
      return reply.created(modelAccessory, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateModelAccessorySchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const modelAccessory = await service.update(id, data, {
        model: { select: { id: true, name: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      })
      if (!modelAccessory) return reply.fail(404, '型号配件关联不存在')
      return reply.ok(modelAccessory)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '型号配件关联不存在')
      return reply.ok(null, '删除成功')
    })
}