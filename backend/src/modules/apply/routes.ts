import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { applyListQuerySchema, createApplySchema, approveApplySchema, rejectApplySchema } from './schema.js'
import { ApplyService } from './service.js'
import { ApplyRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import { idParamSchema } from '../../lib/schemas.js'

export default async function applyRoutes(app: FastifyInstance) {
  const applyService = new ApplyService(new ApplyRepository(prisma), app.log)
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.get('/', {
    schema: { querystring: applyListQuerySchema }
  }, async (request, reply) => {
    const list = await applyService.getList(request.query)
    return reply.ok(list)
  })

  api.get('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const apply = await applyService.getById(id)
    if (!apply) return reply.fail(404, '申请记录不存在')
    return reply.ok(apply)
  })

  api.post('/', {
    schema: { body: createApplySchema }
  }, async (request, reply) => {
    const user = request.user
    const apply = await applyService.createApplication(request.body, user.userId, user.deptId ?? undefined)
    return reply.created(apply, '申请成功')
  })

  api.put('/:id/approve', {
    schema: { params: idParamSchema, body: approveApplySchema }
  }, async (request, reply) => {
    const { id } = request.params
    const apply = await applyService.approve(id, request.body, request.user.userId)
    if (!apply) return reply.fail(404, '申请记录不存在')
    return reply.ok(apply)
  })

  api.put('/:id/reject', {
    schema: { params: idParamSchema, body: rejectApplySchema }
  }, async (request, reply) => {
    const { id } = request.params
    const apply = await applyService.reject(id, request.body, request.user.userId)
    if (!apply) return reply.fail(404, '申请记录不存在')
    return reply.ok(apply)
  })

  api.put('/:id/complete', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const apply = await applyService.complete(id)
    if (!apply) return reply.fail(404, '申请记录不存在')
    return reply.ok(apply)
  })

  api.delete('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const existing = await applyService.getById(id)
    if (!existing) return reply.fail(404, '申请记录不存在')
    await applyService.remove(id)
    return reply.ok(null, '删除成功')
  })
}
