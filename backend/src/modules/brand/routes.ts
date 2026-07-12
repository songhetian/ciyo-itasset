import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { brandListQuerySchema, createBrandSchema, updateBrandSchema } from './schema.js'
import { BrandService } from './service.js'
import { BrandRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function brandRoutes(app: FastifyInstance) {
  const service = new BrandService(new BrandRepository(prisma))

  app.get('/', { schema: { querystring: brandListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const brand = await service.getById(id)
      if (!brand) return reply.fail(404, '品牌不存在')
      return reply.ok(brand)
    })

  app.post('/', { schema: { body: createBrandSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const brand = await service.create(data)
      return reply.created(brand, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateBrandSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const brand = await service.update(id, data)
      if (!brand) return reply.fail(404, '品牌不存在')
      return reply.ok(brand)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '品牌不存在')
      return reply.ok(null, '删除成功')
    })
}