import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  failureListQuerySchema, createFailureSchema, resolveFailureSchema
} from './schema.js'
import { FailureService } from './service.js'
import { FailureRepository } from './repository.js'
import { DeviceRepository } from '../device/repository.js'
import { prisma } from '../../lib/prisma.js'
import { idParamSchema } from '../../lib/schemas.js'
import { mergeDataScopeWhere } from '../../lib/data-scope.js'

export default async function failureRoutes(app: FastifyInstance) {
  const deviceRepository = new DeviceRepository(prisma)
  const failureService = new FailureService(new FailureRepository(prisma, deviceRepository), app.log)
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.get('/', {
    schema: { querystring: failureListQuerySchema }
  }, async (request, reply) => {
    const query = request.query
    const user = request.user
    const where = mergeDataScopeWhere(
      {},
      { userId: user.userId, deptId: user.deptId, dataScope: user.dataScope }
    )
    if (Object.keys(where).length > 0 && !query.deptId) {
      (query as any).deptId = (where as any).deptId
    }
    return reply.ok(await failureService.getList(query))
  })

  api.get('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const failure = await failureService.getById(id)
    if (!failure) return reply.fail(404, '故障记录不存在')
    return reply.ok(failure)
  })

  api.post('/', {
    schema: { body: createFailureSchema }
  }, async (request, reply) => {
    const failure = await failureService.create(request.body, request.user.userId)
    return reply.created(failure, '创建成功')
  })

  api.put('/:id/process', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const failure = await failureService.process(id)
    if (!failure) return reply.fail(404, '故障记录不存在')
    return reply.ok(failure)
  })

  api.put('/:id/resolve', {
    schema: { params: idParamSchema, body: resolveFailureSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const failure = await failureService.resolve(id, request.user.userId)
    if (!failure) return reply.fail(404, '故障记录不存在')
    return reply.ok(failure)
  })
}
