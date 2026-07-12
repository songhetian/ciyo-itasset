import type { FastifyInstance } from 'fastify'
import { operLogListQuerySchema } from './schema.js'
import { OperLogService } from './service.js'
import { OperLogRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function operLogRoutes(app: FastifyInstance) {
  const service = new OperLogService(new OperLogRepository(prisma))

  app.get('/', async (request, reply) => {
    const query = operLogListQuerySchema.parse(request.query)
    const data = await service.list(query)
    return reply.ok(data)
  })

  app.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = await service.getById(Number(id))
    if (!data) {
      return reply.fail(404, '日志不存在')
    }
    return reply.ok(data)
  })

  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const success = await service.remove(Number(id))
    if (!success) {
      return reply.fail(404, '日志不存在')
    }
    return reply.ok(null)
  })

  app.delete('/clear', async (_request, reply) => {
    const data = await service.clearAll()
    return reply.ok(data)
  })
}
