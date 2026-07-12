import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { deviceUpgradeListQuerySchema, createDeviceUpgradeSchema } from './schema.js'
import { DeviceUpgradeService } from './service.js'
import { DeviceUpgradeRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import { idParamSchema } from '../../lib/schemas.js'

export default async function deviceUpgradeRoutes(app: FastifyInstance) {
  const upgradeService = new DeviceUpgradeService(new DeviceUpgradeRepository(prisma), app.log)
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.get('/', {
    schema: { querystring: deviceUpgradeListQuerySchema }
  }, async (request, reply) => {
    const list = await upgradeService.getList(request.query)
    return reply.ok(list)
  })

  api.get('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const upgrade = await upgradeService.getById(id)
    if (!upgrade) return reply.fail(404, '升级记录不存在')
    return reply.ok(upgrade)
  })

  api.post('/', {
    schema: { body: createDeviceUpgradeSchema }
  }, async (request, reply) => {
    const upgrade = await upgradeService.createUpgrade(request.body, request.user.userId)
    return reply.created(upgrade, '升级成功')
  })

  api.delete('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const existing = await upgradeService.getById(id)
    if (!existing) return reply.fail(404, '升级记录不存在')
    await upgradeService.remove(id)
    return reply.ok(null, '删除成功')
  })
}
