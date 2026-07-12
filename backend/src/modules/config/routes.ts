import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { configListQuerySchema, createConfigSchema, updateConfigSchema } from './schema.js'
import { ConfigService } from './service.js'
import { ConfigRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function configRoutes(app: FastifyInstance) {
  const service = new ConfigService(new ConfigRepository(prisma))

  app.get('/', { schema: { querystring: configListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const config = await service.getById(id)
      if (!config) return reply.fail(404, '参数配置不存在')
      return reply.ok(config)
    })

  app.post('/', { schema: { body: createConfigSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const config = await service.create(data)
      return reply.created(config, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateConfigSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const config = await service.update(id, data)
      if (!config) return reply.fail(404, '参数配置不存在')
      return reply.ok(config)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '参数配置不存在')
      return reply.ok(null, '删除成功')
    })
}
