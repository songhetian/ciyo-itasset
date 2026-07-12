import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { jobListQuerySchema, createJobSchema, updateJobSchema } from './schema.js'
import { JobService } from './service.js'
import { JobRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function jobRoutes(app: FastifyInstance) {
  const service = new JobService(new JobRepository(prisma))

  app.get('/', { schema: { querystring: jobListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const job = await service.getById(id)
      if (!job) return reply.fail(404, '任务不存在')
      return reply.ok(job)
    })

  app.post('/', { schema: { body: createJobSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const job = await service.create(data)
      return reply.created(job, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateJobSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const job = await service.update(id, data)
      if (!job) return reply.fail(404, '任务不存在')
      return reply.ok(job)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '任务不存在')
      return reply.ok(null, '删除成功')
    })

  app.put('/:id/run', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.runOnce(id)
      if (!success) return reply.fail(404, '任务不存在')
      return reply.ok(null, '执行成功')
    })

  app.put('/:id/pause', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const job = await service.pause(id)
      if (!job) return reply.fail(404, '任务不存在')
      return reply.ok(job, '暂停成功')
    })

  app.put('/:id/resume', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const job = await service.resume(id)
      if (!job) return reply.fail(404, '任务不存在')
      return reply.ok(job, '恢复成功')
    })
}
