import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import {
  roleListQuerySchema,
  createRoleSchema,
  updateRoleSchema
} from './schema.js'
import { RoleService } from './service.js'
import { RoleRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import { registerCrudRoutes } from '../../lib/crud-routes.js'

export default async function roleRoutes(app: FastifyInstance) {
  const service = new RoleService(new RoleRepository(prisma))
  await registerCrudRoutes(app, {
    entityName: '角色',
    service,
    schemas: {
      listQuery: roleListQuerySchema,
      create: createRoleSchema,
      update: updateRoleSchema
    }
  })

  const idParamSchema = z.object({ id: z.coerce.number().int().positive() })
  const assignMenusSchema = z.object({ menuIds: z.array(z.number().int().positive()) })
  const assignDeptsSchema = z.object({ deptIds: z.array(z.number().int().positive()) })

  app.get('/:id/menus', { schema: { params: idParamSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const menuIds = await service.getMenuIdsByRoleId(id)
      return reply.ok(menuIds)
    })

  app.get('/:id/depts', { schema: { params: idParamSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const deptIds = await service.getDeptIdsByRoleId(id)
      return reply.ok(deptIds)
    })

  app.post('/:id/menus', { schema: { params: idParamSchema, body: assignMenusSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const result = await service.assignMenus(id, (request.body as any).menuIds)
      return reply.ok(result)
    })

  app.post('/:id/depts', { schema: { params: idParamSchema, body: assignDeptsSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const result = await service.assignDepts(id, (request.body as any).deptIds)
      return reply.ok(result)
    })
}
