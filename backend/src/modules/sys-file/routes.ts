import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { sysFileListQuerySchema, uploadFileSchema } from './schema.js'
import { SysFileService } from './service.js'
import { SysFileRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function sysFileRoutes(app: FastifyInstance) {
  const service = new SysFileService(new SysFileRepository(prisma))

  app.get('/', { schema: { querystring: sysFileListQuerySchema } },
    async (request, reply) => {
      const result = await service.getList(request.query as any)
      return reply.ok(result)
    })

  app.get('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const file = await service.getById(id)
      if (!file) return reply.fail(404, '文件不存在')
      return reply.ok(file)
    })

  app.post('/upload', { schema: { body: uploadFileSchema } },
    async (request, reply) => {
      const data = { ...(request.body as any), createBy: request.user.userId }
      const file = await service.upload(data)
      return reply.created(file, '上传成功')
    })

  app.delete('/:id', { schema: { params: z.object({ id: z.coerce.number().int().positive() }) } },
    async (request, reply) => {
      const id = Number((request.params as { id: string }).id)
      const success = await service.remove(id)
      if (!success) return reply.fail(404, '文件不存在')
      return reply.ok(null, '删除成功')
    })
}
