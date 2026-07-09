import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  stocktakeListQuerySchema, stocktakeListResponseSchema, stocktakeResponseSchema,
  createStocktakeSchema, scanDeviceSchema
} from './schema.js'
import { StocktakeService } from './service.js'

export default async function stocktakeRoutes(app: FastifyInstance) {
  const stocktakeService = new StocktakeService()
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.addHook('onRequest', async (request, reply) => {
    try { await request.jwtVerify() } catch {
      return reply.status(401).send({ error: 'Unauthorized' })
    }
  })

  api.get('/', {
    schema: { querystring: stocktakeListQuerySchema, response: { 200: stocktakeListResponseSchema } }
  }, async (request) => stocktakeService.getList(request.query))

  api.get('/:id', {
    schema: { response: { 200: stocktakeResponseSchema } }
  }, async (request, reply) => {
    const s = await stocktakeService.getById(Number(request.params.id))
    if (!s) return reply.status(404).send({ error: 'Stocktake not found' })
    return s
  })

  api.post('/', {
    schema: { body: createStocktakeSchema, response: { 200: stocktakeResponseSchema } }
  }, async (request, reply) => {
    const s = await stocktakeService.create(request.body)
    return reply.status(201).send(s)
  })

  api.post('/:id/scan', {
    schema: { body: scanDeviceSchema }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const result = await stocktakeService.scan(id, request.body.deviceNo, (request.user as any).userId)
    if (!result) return reply.status(404).send({ error: 'Stocktake or device not found' })
    return result
  })

  api.put('/:id/close', {
    schema: { response: { 200: stocktakeResponseSchema } }
  }, async (request, reply) => {
    const s = await stocktakeService.close(Number(request.params.id))
    if (!s) return reply.status(404).send({ error: 'Stocktake not found' })
    return s
  })
}
