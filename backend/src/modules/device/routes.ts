import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  deviceListQuerySchema,
  createDeviceSchema,
  updateDeviceSchema,
  allocateDeviceSchema,
  scrapDeviceSchema,
  upgradeDeviceSchema
} from './schema.js'
import { DeviceService } from './service.js'
import { DeviceRepository } from './repository.js'
import { ModelRepository } from '../model/repository.js'
import { prisma } from '../../lib/prisma.js'
import { idParamSchema } from '../../lib/schemas.js'
import { mergeDataScopeWhere } from '../../lib/data-scope.js'

export default async function deviceRoutes(app: FastifyInstance) {
  const modelRepository = new ModelRepository(prisma)
  const deviceService = new DeviceService(new DeviceRepository(prisma, modelRepository), app.log)
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.get('/', {
    schema: { querystring: deviceListQuerySchema }
  }, async (request, reply) => {
    const query = request.query
    const user = request.user
    const where = mergeDataScopeWhere(
      {},
      { userId: user.userId, deptId: user.deptId, dataScope: user.dataScope }
    )
    // 将数据权限的 deptId 合并到查询条件中
    if (Object.keys(where).length > 0 && !query.deptId) {
      (query as any).deptId = (where as any).deptId
    }
    return reply.ok(await deviceService.getList(query))
  })

  api.get('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const device = await deviceService.getById(id)
    if (!device) return reply.fail(404, '设备不存在')
    return reply.ok(device)
  })

  api.post('/', {
    schema: { body: createDeviceSchema }
  }, async (request, reply) => {
    const device = await deviceService.create(request.body)
    return reply.created(device, '创建成功')
  })

  api.put('/:id', {
    schema: { params: idParamSchema, body: updateDeviceSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const device = await deviceService.update(id, request.body)
    if (!device) return reply.fail(404, '设备不存在')
    return reply.ok(device)
  })

  api.delete('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const success = await deviceService.remove(id)
    if (!success) return reply.fail(404, '设备不存在')
    return reply.ok({ success: true })
  })

  api.post('/:id/allocate', {
    schema: { params: idParamSchema, body: allocateDeviceSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const device = await deviceService.allocate(id, request.body)
    if (!device) return reply.fail(404, '设备不存在')
    return reply.ok(device)
  })

  api.post('/:id/scrap', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const body = request.body as { reason?: string }
    const device = await deviceService.scrap(id, body?.reason)
    if (!device) return reply.fail(404, '设备不存在')
    return reply.ok(device)
  })

  api.post('/:id/upgrade', {
    schema: { params: idParamSchema, body: upgradeDeviceSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const device = await deviceService.getById(id)
    if (!device) return reply.fail(404, '设备不存在')
    const result = await deviceService.upgrade(id, request.body, request.user.userId)
    if (!result.success) return reply.fail(400, '设备升级失败')
    return reply.ok({ success: true })
  })
}
