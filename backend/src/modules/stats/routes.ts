import type { FastifyInstance } from 'fastify'
import { StatsService } from './service.js'
import { StatsRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function statsRoutes(app: FastifyInstance) {
  const service = new StatsService(new StatsRepository(prisma))

  app.get('/', async (request, reply) => {
    const stats = await service.getStats()
    return reply.ok(stats)
  })
}
