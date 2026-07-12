import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { accessoryBrandListQuerySchema, createAccessoryBrandSchema } from './schema.js'
import { AccessoryBrandService } from './service.js'
import { AccessoryBrandRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function accessoryBrandRoutes(app: FastifyInstance) {
  const service = new AccessoryBrandService(new AccessoryBrandRepository(prisma))

  app.get('/', { schema: { querystring: accessoryBrandListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const accessoryBrand = await service.getById(id, {
        accessory: { select: { id: true, name: true } },
        brand: { select: { id: true, name: true } }
      })
      if (!accessoryBrand) return reply.fail(404, '配件品牌关联不存在')
      return reply.ok(accessoryBrand)
    })

  app.post('/', { schema: { body: createAccessoryBrandSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const accessoryBrand = await service.create(data, {
        accessory: { select: { id: true, name: true } },
        brand: { select: { id: true, name: true } }
      })
      return reply.created(accessoryBrand, '创建成功')
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '配件品牌关联不存在')
      return reply.ok(null, '删除成功')
    })
}