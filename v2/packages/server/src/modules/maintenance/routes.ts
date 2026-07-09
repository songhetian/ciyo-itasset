import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  maintenanceListQuerySchema, maintenanceListResponseSchema, maintenanceResponseSchema,
  createMaintenanceSchema, completeMaintenanceSchema
} from './schema.js'
import { MaintenanceService } from './service.js'

export default async function maintenanceRoutes(app: FastifyInstance) {
  const maintenanceService = new MaintenanceService()
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.addHook('onRequest', async (request, reply) => {
    try { await request.jwtVerify() } catch {
      return reply.status(401).send({ error: 'Unauthorized' })
    }
  })

  api.get('/', {
    schema: { querystring: maintenanceListQuerySchema, response: { 200: maintenanceListResponseSchema } }
  }, async (request) => maintenanceService.getList(request.query))

  api.get('/:id', {
    schema: { response: { 200: maintenanceResponseSchema } }
  }, async (request, reply) => {
    const m = await maintenanceService.getById(Number(request.params.id))
    if (!m) return reply.status(404).send({ error: 'Maintenance not found' })
    return m
  })

  api.post('/', {
    schema: { body: createMaintenanceSchema, response: { 200: maintenanceResponseSchema } }
  }, async (request, reply) => {
    const m = await maintenanceService.create(request.body)
    return reply.status(201).send(m)
  })

  api.put('/:id/complete', {
    schema: { body: completeMaintenanceSchema, response: { 200: maintenanceResponseSchema } }
  }, async (request, reply) => {
    const m = await maintenanceService.complete(Number(request.params.id))
    if (!m) return reply.status(404).send({ error: 'Maintenance not found' })
    return m
  })
}
