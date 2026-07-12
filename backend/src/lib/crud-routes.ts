import type { FastifyInstance } from 'fastify'
import { ZodTypeAny, z } from 'zod'
import { BaseService } from './base-service.js'
import type { AuthUser } from '../plugins/auth.js'

export interface CrudRoutesOptions<TService extends BaseService<any, any>> {
  entityName: string
  service: TService
  schemas: {
    listQuery: ZodTypeAny
    create: ZodTypeAny
    update: ZodTypeAny
    idParam?: ZodTypeAny
  }
  preprocessQuery?: (query: any, user: AuthUser) => any
}

export async function registerCrudRoutes<TService extends BaseService<any, any>>(
  app: FastifyInstance,
  options: CrudRoutesOptions<TService>
): Promise<void> {
  const { entityName, service, schemas, preprocessQuery } = options
  const idParamSchema = schemas.idParam || z.object({ id: z.coerce.number().int().positive() })

  app.get('/', { schema: { querystring: schemas.listQuery } },
    async (request, reply) => {
      const query = request.query as Record<string, unknown>
      const processed = preprocessQuery ? preprocessQuery(query, request.user) : query
      return reply.ok(await service.getList!(processed))
    })

  app.get('/:id', { schema: { params: idParamSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const entity = await service.getById(id)
      if (!entity) return reply.fail(404, `${entityName}不存在`)
      return reply.ok(entity)
    })

  app.post('/', { schema: { body: schemas.create } },
    async (request, reply) => {
      const body = request.body as any
      const data = { ...body, createBy: request.user.userId }
      const entity = await service.create(data)
      return reply.created(entity, '创建成功')
    })

  app.put('/:id', { schema: { params: idParamSchema, body: schemas.update } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const body = request.body as any
      const data = { ...body, updateBy: request.user.userId }
      const entity = await service.update(id, data)
      if (!entity) return reply.fail(404, `${entityName}不存在`)
      return reply.ok(entity)
    })

  app.delete('/:id', { schema: { params: idParamSchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, `${entityName}不存在`)
      return reply.ok({ success: true })
    })
}
