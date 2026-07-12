import type { FastifyInstance } from 'fastify'
import { loginLogListQuerySchema } from './schema.js'
import { LoginLogService } from './service.js'
import { LoginLogRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function loginLogRoutes(app: FastifyInstance) {
  const service = new LoginLogService(new LoginLogRepository(prisma))

  app.get('/', async (request, reply) => {
    const query = loginLogListQuerySchema.parse(request.query)
    const data = await service.list(query)
    return reply.ok(data)
  })

  app.delete('/clear', async (_request, reply) => {
    const data = await service.clearAll()
    return reply.ok(data)
  })
}
