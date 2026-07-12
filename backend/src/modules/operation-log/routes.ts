import type { FastifyInstance } from 'fastify'
import {
  createOperationLogSchema,
  operationLogListQuerySchema
} from './schema.js'
import { OperationLogService } from './service.js'
import { OperationLogRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'

export default async function operationLogRoutes(app: FastifyInstance) {
  const service = new OperationLogService(new OperationLogRepository(prisma))

  app.get('/', async (request, reply) => {
    const query = operationLogListQuerySchema.parse(request.query)
    const data = await service.list(query)
    return reply.ok(data)
  })

  app.get('/export', async (request, reply) => {
    const query = operationLogListQuerySchema.parse(request.query)
    const logs = await new OperationLogRepository(prisma).findAllForExport(query)

    const headers = ['ID', '操作人', '操作时间', '操作类型', '对象类型', '对象ID', '变更前', '变更后', 'IP地址']
    const escape = (v: any) => {
      const s = v === null || v === undefined ? '' : String(v)
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    }
    const rows = logs.map((log: any) => [
      log.id,
      log.operatorName,
      log.operationTime instanceof Date ? log.operationTime.toISOString() : log.operationTime,
      log.operationType,
      log.entityType,
      log.entityId ?? '',
      log.beforeData ?? '',
      log.afterData ?? '',
      log.ipAddress ?? ''
    ].map(escape).join(','))

    const csv = [headers.join(','), ...rows].join('\n')
    reply.header('Content-Type', 'text/csv; charset=utf-8')
    reply.header('Content-Disposition', `attachment; filename="operation-logs-${Date.now()}.csv"`)
    return reply.send('﻿' + csv)
  })

  app.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = await service.getById(Number(id))
    if (!data) {
      return reply.fail(404, '日志不存在')
    }
    return reply.ok(data)
  })

  app.post('/', async (request, reply) => {
    const body = createOperationLogSchema.parse(request.body)
    const user = request.user as { userId: number; username: string } | undefined
    const ipAddress = request.ip

    const data = await service.record(body, {
      operatorId: user?.userId ?? 0,
      operatorName: user?.username ?? 'system',
      ipAddress
    })
    return reply.ok(data)
  })
}
