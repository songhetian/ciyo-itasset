import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { allocationListQuerySchema, createAllocationSchema } from './schema.js'
import { AllocationService } from './service.js'
import { AllocationRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import { idParamSchema } from '../../lib/schemas.js'

export default async function allocationRoutes(app: FastifyInstance) {
  const allocationService = new AllocationService(new AllocationRepository(prisma), app.log)
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.get('/', {
    schema: { querystring: allocationListQuerySchema }
  }, async (request, reply) => {
    const list = await allocationService.getList(request.query)
    return reply.ok(list)
  })

  api.get('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const allocation = await allocationService.getById(id)
    if (!allocation) return reply.fail(404, '分配记录不存在')
    return reply.ok(allocation)
  })

  api.post('/', {
    schema: { body: createAllocationSchema }
  }, async (request, reply) => {
    const allocation = await allocationService.allocate(request.body, request.user.userId)
    return reply.created(allocation, '分配成功')
  })

  api.put('/:id/return', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const allocation = await allocationService.returnAsset(id)
    if (!allocation) return reply.fail(404, '分配记录不存在')
    return reply.ok(allocation)
  })

  api.delete('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const existing = await allocationService.getById(id)
    if (!existing) return reply.fail(404, '分配记录不存在')
    await allocationService.remove(id)
    return reply.ok(null, '删除成功')
  })
}
