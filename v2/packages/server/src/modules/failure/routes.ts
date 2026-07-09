import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  failureListQuerySchema, failureListResponseSchema, failureResponseSchema,
  createFailureSchema, resolveFailureSchema
} from './schema.js'
import { FailureService } from './service.js'

export default async function failureRoutes(app: FastifyInstance) {
  const failureService = new FailureService()
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.addHook('onRequest', async (request, reply) => {
    try { await request.jwtVerify() } catch {
      return reply.status(401).send({ error: 'Unauthorized' })
    }
  })

  api.get('/', {
    schema: { querystring: failureListQuerySchema, response: { 200: failureListResponseSchema } }
  }, async (request) => failureService.getList(request.query))

  api.get('/:id', {
    schema: { response: { 200: failureResponseSchema } }
  }, async (request, reply) => {
    const failure = await failureService.getById(Number(request.params.id))
    if (!failure) return reply.status(404).send({ error: 'Failure not found' })
    return failure
  })

  api.post('/', {
    schema: { body: createFailureSchema, response: { 200: failureResponseSchema } }
  }, async (request, reply) => {
    const failure = await failureService.create(request.body, (request.user as any).userId)
    return reply.status(201).send(failure)
  })

  api.put('/:id/process', {
    schema: { response: { 200: failureResponseSchema } }
  }, async (request, reply) => {
    const failure = await failureService.process(Number(request.params.id))
    if (!failure) return reply.status(404).send({ error: 'Failure not found' })
    return failure
  })

  api.put('/:id/resolve', {
    schema: { body: resolveFailureSchema, response: { 200: failureResponseSchema } }
  }, async (request, reply) => {
    const failure = await failureService.resolve(Number(request.params.id), (request.user as any).userId)
    if (!failure) return reply.status(404).send({ error: 'Failure not found' })
    return failure
  })
}
