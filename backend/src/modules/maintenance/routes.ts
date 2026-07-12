import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  maintenanceListQuerySchema, createMaintenanceSchema, completeMaintenanceSchema
} from './schema.js'
import { MaintenanceService } from './service.js'
import { MaintenanceRepository } from './repository.js'
import { DeviceRepository } from '../device/repository.js'
import { prisma } from '../../lib/prisma.js'
import { idParamSchema } from '../../lib/schemas.js'
import { mergeDataScopeWhere } from '../../lib/data-scope.js'

export default async function maintenanceRoutes(app: FastifyInstance) {
  const deviceRepository = new DeviceRepository(prisma)
  const maintenanceService = new MaintenanceService(new MaintenanceRepository(prisma, deviceRepository), app.log)
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.get('/', {
    schema: { querystring: maintenanceListQuerySchema }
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
    return reply.ok(await maintenanceService.getList(query))
  })

  api.get('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const m = await maintenanceService.getById(id)
    if (!m) return reply.fail(404, '维修记录不存在')
    return reply.ok(m)
  })

  api.post('/', {
    schema: { body: createMaintenanceSchema }
  }, async (request, reply) => {
    const m = await maintenanceService.create(request.body)
    return reply.created(m, '创建成功')
  })

  api.put('/:id/start', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const m = await maintenanceService.start(id)
    if (!m) return reply.fail(404, '维修记录不存在')
    return reply.ok(m)
  })

  api.put('/:id/complete', {
    schema: { params: idParamSchema, body: completeMaintenanceSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const m = await maintenanceService.complete(id)
    if (!m) return reply.fail(404, '维修记录不存在')
    return reply.ok(m)
  })
}
