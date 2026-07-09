import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { userListQuerySchema, userListResponseSchema, userResponseSchema, createUserSchema, updateUserSchema } from './schema.js'
import { UserService } from './service.js'

export default async function userRoutes(app: FastifyInstance) {
  const userService = new UserService()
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
      querystring: userListQuerySchema,
      response: {
        200: userListResponseSchema
      }
    }
  }, async (request) => {
    return userService.getList(request.query)
  })

  api.get('/:id', {
    schema: {
      response: {
        200: userResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const user = await userService.getById(id)
    if (!user) {
      return reply.status(404).send({ error: 'User not found' })
    }
    return user
  })

  api.post('/', {
    schema: {
      body: createUserSchema,
      response: {
        200: userResponseSchema
      }
    }
  }, async (request, reply) => {
    const user = await userService.create(request.body)
    return reply.status(201).send(user)
  })

  api.put('/:id', {
    schema: {
      body: updateUserSchema,
      response: {
        200: userResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const user = await userService.update(id, request.body)
    if (!user) {
      return reply.status(404).send({ error: 'User not found' })
    }
    return user
  })

  api.delete('/:id', async (request, reply) => {
    const id = Number(request.params.id)
    const success = await userService.remove(id)
    if (!success) {
      return reply.status(404).send({ error: 'User not found' })
    }
    return { success: true }
  })
}
