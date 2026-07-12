import type { FastifyInstance } from 'fastify'
import {
  accessoryListQuerySchema,
  createAccessorySchema,
  updateAccessorySchema
} from './schema.js'
import { AccessoryService } from './service.js'
import { AccessoryRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import { registerCrudRoutes } from '../../lib/crud-routes.js'

export default async function accessoryRoutes(app: FastifyInstance) {
  const service = new AccessoryService(new AccessoryRepository(prisma))
  await registerCrudRoutes(app, {
    entityName: '配件',
    service,
    schemas: {
      listQuery: accessoryListQuerySchema,
      create: createAccessorySchema,
      update: updateAccessorySchema
    }
  })
}
