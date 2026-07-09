import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  modelListQuerySchema,
  modelListResponseSchema,
  modelResponseSchema,
  createModelSchema,
  updateModelSchema
} from './schema.js'
import { ModelService } from './service.js'

export default async function modelRoutes(app: FastifyInstance) {
  const modelService = new ModelService()
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify()
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' })
    }
  })

  api.get('/', {
    schema: {
      querystring: modelListQuerySchema,
      response: {
        200: modelListResponseSchema
      }
    }
  }, async (request) => {
    return modelService.getList(request.query)
  })

  api.get('/:id', {
    schema: {
      response: {
        200: modelResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const model = await modelService.getById(id)
    if (!model) {
      return reply.status(404).send({ error: 'Model not found' })
    }
    return model
  })

  api.post('/', {
    schema: {
      body: createModelSchema,
      response: {
        200: modelResponseSchema
      }
    }
  }, async (request, reply) => {
    const model = await modelService.create(request.body)
    return reply.status(201).send(model)
  })

  api.put('/:id', {
    schema: {
      body: updateModelSchema,
      response: {
        200: modelResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const model = await modelService.update(id, request.body)
    if (!model) {
      return reply.status(404).send({ error: 'Model not found' })
    }
    return model
  })

  api.delete('/:id', async (request, reply) => {
    const id = Number(request.params.id)
    const success = await modelService.remove(id)
    if (!success) {
      return reply.status(404).send({ error: 'Model not found' })
    }
    return { success: true }
  })
}
