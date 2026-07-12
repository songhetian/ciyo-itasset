import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { deviceAccessoryListQuerySchema, createDeviceAccessorySchema, updateDeviceAccessorySchema } from './schema.js'
import { DeviceAccessoryService } from './service.js'
import { DeviceAccessoryRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function deviceAccessoryRoutes(app: FastifyInstance) {
  const service = new DeviceAccessoryService(new DeviceAccessoryRepository(prisma))

  app.get('/', { schema: { querystring: deviceAccessoryListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const deviceAccessory = await service.getById(id, {
        device: { select: { id: true, name: true, deviceNo: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      })
      if (!deviceAccessory) return reply.fail(404, '设备配件关联不存在')
      return reply.ok(deviceAccessory)
    })

  app.post('/', { schema: { body: createDeviceAccessorySchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const deviceAccessory = await service.create(data, {
        device: { select: { id: true, name: true, deviceNo: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      })
      return reply.created(deviceAccessory, '创建成功')
    })

  app.put('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }), body: updateDeviceAccessorySchema } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const data = { ...(request.body as any), updateBy: request.user.userId }
      const deviceAccessory = await service.update(id, data, {
        device: { select: { id: true, name: true, deviceNo: true } },
        accessory: { select: { id: true, name: true, specifications: true } }
      })
      if (!deviceAccessory) return reply.fail(404, '设备配件关联不存在')
      return reply.ok(deviceAccessory)
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '设备配件关联不存在')
      return reply.ok(null, '删除成功')
    })
}