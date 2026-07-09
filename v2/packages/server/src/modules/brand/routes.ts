import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  brandListQuerySchema,
  brandListResponseSchema,
  brandResponseSchema,
  createBrandSchema,
  updateBrandSchema
} from './schema.js'
import { BrandService } from './service.js'

export default async function brandRoutes(app: FastifyInstance) {
  const brandService = new BrandService()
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
      querystring: brandListQuerySchema,
      response: {
        200: brandListResponseSchema
      }
    }
  }, async (request) => {
    return brandService.getList(request.query)
  })

  api.get('/:id', {
    schema: {
      response: {
        200: brandResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const brand = await brandService.getById(id)
    if (!brand) {
      return reply.status(404).send({ error: 'Brand not found' })
    }
    return brand
  })

  api.post('/', {
    schema: {
      body: createBrandSchema,
      response: {
        200: brandResponseSchema
      }
    }
  }, async (request, reply) => {
    const brand = await brandService.create(request.body)
    return reply.status(201).send(brand)
  })

  api.put('/:id', {
    schema: {
      body: updateBrandSchema,
      response: {
        200: brandResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const brand = await brandService.update(id, request.body)
    if (!brand) {
      return reply.status(404).send({ error: 'Brand not found' })
    }
    return brand
  })

  api.delete('/:id', async (request, reply) => {
    const id = Number(request.params.id)
    const success = await brandService.remove(id)
    if (!success) {
      return reply.status(404).send({ error: 'Brand not found' })
    }
    return { success: true }
  })
}
