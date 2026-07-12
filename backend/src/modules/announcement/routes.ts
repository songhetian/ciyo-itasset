import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { announcementListQuerySchema, createAnnouncementSchema, updateAnnouncementSchema } from './schema.js'
import { AnnouncementService } from './service.js'
import { AnnouncementRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function announcementRoutes(app: FastifyInstance) {
  const service = new AnnouncementService(new AnnouncementRepository(prisma))

  app.get('/', { schema: { querystring: announcementListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const announcement = await service.getById(id)
      if (!announcement) return reply.fail(404, '通知公告不存在')
      return reply.ok(announcement)
    })

  app.post('/', { schema: { body: createAnnouncementSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const announcement = await service.create(data)
      return reply.created(announcement, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateAnnouncementSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const announcement = await service.update(id, data)
      if (!announcement) return reply.fail(404, '通知公告不存在')
      return reply.ok(announcement)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '通知公告不存在')
      return reply.ok(null, '删除成功')
    })
}
