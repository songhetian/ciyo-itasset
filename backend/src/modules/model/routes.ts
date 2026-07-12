import type { FastifyInstance } from 'fastify'
import {
  modelListQuerySchema,
  createModelSchema,
  updateModelSchema
} from './schema.js'
import { ModelService } from './service.js'
import { ModelRepository } from './repository.js'
import { AccessoryRepository } from '../accessory/repository.js'
import { prisma } from '../../lib/prisma.js'
import { registerCrudRoutes } from '../../lib/crud-routes.js'

export default async function modelRoutes(app: FastifyInstance) {
  const accessoryRepository = new AccessoryRepository(prisma)
  const service = new ModelService(new ModelRepository(prisma, accessoryRepository))
  await registerCrudRoutes(app, {
    entityName: '型号',
    service,
    schemas: {
      listQuery: modelListQuerySchema,
      create: createModelSchema,
      update: updateModelSchema
    }
  })
}
