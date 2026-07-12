import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { jobLogListQuerySchema } from './schema.js'
import { JobLogService } from './service.js'
import { JobLogRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function jobLogRoutes(app: FastifyInstance) {
  const service = new JobLogService(new JobLogRepository(prisma))

  app.get('/', { schema: { querystring: jobLogListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const jobLog = await service.getById(id)
      if (!jobLog) return reply.fail(404, '日志不存在')
      return reply.ok(jobLog)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '日志不存在')
      return reply.ok(null, '删除成功')
    })

  app.delete('/clear', async (request, reply) => {
    const count = await service.clear()
    return reply.ok({ count }, `清空成功，共删除 ${count} 条记录`)
  })
}
