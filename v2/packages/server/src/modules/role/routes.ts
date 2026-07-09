import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import {
  roleListQuerySchema,
  roleListResponseSchema,
  roleResponseSchema,
  createRoleSchema,
  updateRoleSchema
} from './schema.js'
import { RoleService } from './service.js'

export default async function roleRoutes(app: FastifyInstance) {
  const roleService = new RoleService()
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
      querystring: roleListQuerySchema,
      response: {
        200: roleListResponseSchema
      }
    }
  }, async (request) => {
    return roleService.getList(request.query)
  })

  api.get('/:id', {
    schema: {
      response: {
        200: roleResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const role = await roleService.getById(id)
    if (!role) {
      return reply.status(404).send({ error: 'Role not found' })
    }
    return role
  })

  api.post('/', {
    schema: {
      body: createRoleSchema,
      response: {
        200: roleResponseSchema
      }
    }
  }, async (request, reply) => {
    const role = await roleService.create(request.body)
    return reply.status(201).send(role)
  })

  api.put('/:id', {
    schema: {
      body: updateRoleSchema,
      response: {
        200: roleResponseSchema
      }
    }
  }, async (request, reply) => {
    const id = Number(request.params.id)
    const role = await roleService.update(id, request.body)
    if (!role) {
      return reply.status(404).send({ error: 'Role not found' })
    }
    return role
  })

  api.delete('/:id', async (request, reply) => {
    const id = Number(request.params.id)
    const success = await roleService.remove(id)
    if (!success) {
      return reply.status(404).send({ error: 'Role not found' })
    }
    return { success: true }
  })
}
