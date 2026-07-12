import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  stocktakeListQuerySchema, createStocktakeSchema, scanDeviceSchema
} from './schema.js'
import { StocktakeService } from './service.js'
import { StocktakeRepository } from './repository.js'
import { DeviceRepository } from '../device/repository.js'
import { prisma } from '../../lib/prisma.js'
import { idParamSchema } from '../../lib/schemas.js'
import { mergeDataScopeWhere } from '../../lib/data-scope.js'

export default async function stocktakeRoutes(app: FastifyInstance) {
  const deviceRepository = new DeviceRepository(prisma)
  const stocktakeService = new StocktakeService(new StocktakeRepository(prisma, deviceRepository))
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.get('/', {
    schema: { querystring: stocktakeListQuerySchema }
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
    return reply.ok(await stocktakeService.getList(query))
  })

  api.get('/:id', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const s = await stocktakeService.getById(id)
    if (!s) return reply.fail(404, '盘点任务不存在')
    return reply.ok(s)
  })

  api.post('/', {
    schema: { body: createStocktakeSchema }
  }, async (request, reply) => {
    const s = await stocktakeService.create(request.body)
    return reply.created(s, '创建成功')
  })

  api.post('/:id/scan', {
    schema: { params: idParamSchema, body: scanDeviceSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const result = await stocktakeService.scan(id, request.body.deviceNo, request.user.userId)
    if (!result) return reply.fail(404, '盘点任务或设备不存在')
    return reply.ok(result)
  })

  api.put('/:id/close', {
    schema: { params: idParamSchema }
  }, async (request, reply) => {
    const { id } = request.params
    const s = await stocktakeService.close(id)
    if (!s) return reply.fail(404, '盘点任务不存在')
    return reply.ok(s)
  })
}
