import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  accessoryListQuerySchema,
  accessoryListResponseSchema,
  accessoryResponseSchema,
  createAccessorySchema,
  updateAccessorySchema
} from './schema.js'
import { AccessoryService } from './service.js'

export default async function accessoryRoutes(app: FastifyInstance) {
  const accessoryService = new AccessoryService()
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
      querystring: accessoryListQuerySchema,
      response: {
        200: accessoryListResponseSchema
      }
    }
  }, async (request) => {
    return accessoryService.getList(request.query)
  })

  api.get('/:id', {
    schema: {
      response: {
        200: accessoryResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const accessory = await accessoryService.getById(id)
    if (!accessory) {
      return reply.status(404).send({ error: 'Accessory not found' })
    }
    return accessory
  })

  api.post('/', {
    schema: {
      body: createAccessorySchema,
      response: {
        200: accessoryResponseSchema
      }
    }
  }, async (request, reply) => {
    const accessory = await accessoryService.create(request.body)
    return reply.status(201).send(accessory)
  })

  api.put('/:id', {
    schema: {
      body: updateAccessorySchema,
      response: {
        200: accessoryResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const accessory = await accessoryService.update(id, request.body)
    if (!accessory) {
      return reply.status(404).send({ error: 'Accessory not found' })
    }
    return accessory
  })

  api.delete('/:id', async (request, reply) => {
    const id = Number(request.params.id)
    const success = await accessoryService.remove(id)
    if (!success) {
      return reply.status(404).send({ error: 'Accessory not found' })
    }
    return { success: true }
  })
}
