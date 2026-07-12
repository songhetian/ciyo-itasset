import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { createDeptSchema, updateDeptSchema } from './schema.js'
import { DeptService } from './service.js'
import { DeptRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function deptRoutes(app: FastifyInstance) {
  const service = new DeptService(new DeptRepository(prisma))

  app.get('/', async (request, reply) => {
    const tree = await service.getTree()
    return reply.ok(tree)
  })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const dept = await service.getById(id)
      if (!dept) return reply.fail(404, '部门不存在')
      return reply.ok(dept)
    })

  app.post('/', { schema: { body: createDeptSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const dept = await service.create(data)
      return reply.created(dept, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateDeptSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const dept = await service.update(id, data)
      if (!dept) return reply.fail(404, '部门不存在')
      return reply.ok(dept)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '部门不存在')
      return reply.ok(null, '删除成功')
    })
}
