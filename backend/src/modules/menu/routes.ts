import type { FastifyInstance } from 'fastify'
import {
  menuListQuerySchema,
  createMenuSchema,
  updateMenuSchema
} from './schema.js'
import { MenuService } from './service.js'
import { MenuRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import { registerCrudRoutes } from '../../lib/crud-routes.js'

export default async function menuRoutes(app: FastifyInstance) {
  const service = new MenuService(new MenuRepository(prisma))

  await registerCrudRoutes(app, {
    entityName: '菜单',
    service,
    schemas: {
      listQuery: menuListQuerySchema,
      create: createMenuSchema,
      update: updateMenuSchema
    }
  })

  app.get('/tree', async (request, reply) => {
    const data = await service.getTree()
    return reply.ok(data)
  })
}
