import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  deviceListQuerySchema,
  deviceListResponseSchema,
  deviceResponseSchema,
  createDeviceSchema,
  updateDeviceSchema,
  allocateDeviceSchema,
  scrapDeviceSchema,
  upgradeDeviceSchema
} from './schema.js'
import { DeviceService } from './service.js'

export default async function deviceRoutes(app: FastifyInstance) {
  const deviceService = new DeviceService()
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
      querystring: deviceListQuerySchema,
      response: {
        200: deviceListResponseSchema
      }
    }
  }, async (request) => {
    return deviceService.getList(request.query)
  })

  api.get('/:id', {
    schema: {
      response: {
        200: deviceResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const device = await deviceService.getById(id)
    if (!device) {
      return reply.status(404).send({ error: 'Device not found' })
    }
    return device
  })

  api.post('/', {
    schema: {
      body: createDeviceSchema,
      response: {
        200: deviceResponseSchema
      }
    }
  }, async (request, reply) => {
    const device = await deviceService.create(request.body)
    return reply.status(201).send(device)
  })

  api.put('/:id', {
    schema: {
      body: updateDeviceSchema,
      response: {
        200: deviceResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const device = await deviceService.update(id, request.body)
    if (!device) {
      return reply.status(404).send({ error: 'Device not found' })
    }
    return device
  })

  api.delete('/:id', async (request, reply) => {
    const id = Number(request.params.id)
    const success = await deviceService.remove(id)
    if (!success) {
      return reply.status(404).send({ error: 'Device not found' })
    }
    return { success: true }
  })

  api.post('/:id/allocate', {
    schema: {
      body: allocateDeviceSchema,
      response: {
        200: deviceResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const device = await deviceService.allocate(id, request.body)
    if (!device) {
      return reply.status(404).send({ error: 'Device not found' })
    }
    return device
  })

  api.post('/:id/scrap', {
    schema: {
      response: {
        200: deviceResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const body = request.body as any
    const device = await deviceService.scrap(id, body?.reason)
    if (!device) {
      return reply.status(404).send({ error: 'Device not found' })
    }
    return device
  })

  api.post('/:id/upgrade', {
    schema: {
      body: upgradeDeviceSchema
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const device = await deviceService.getById(id)
    if (!device) {
      return reply.status(404).send({ error: 'Device not found' })
    }
    const result = await deviceService.upgrade(id, request.body, (request.user as any).userId)
    if (!result.success) {
      return reply.status(400).send({ error: 'Upgrade failed' })
    }
    return { success: true }
  })
}
