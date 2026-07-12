import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => ({
  OperationLogRepository: vi.fn().mockImplementation(() => ({
    create: vi.fn(async (data: any) => ({
      id: 1,
      operatorId: data.operatorId,
      operatorName: data.operatorName,
      operationTime: new Date('2026-07-10T10:00:00Z'),
      operationType: data.operationType,
      entityType: data.entityType,
      entityId: data.entityId,
      beforeData: data.beforeData ?? null,
      afterData: data.afterData ?? null,
      ipAddress: data.ipAddress ?? null,
      deleted: false
    })),
    findPage: vi.fn(async (filter: any) => ({
      list: [
        {
          id: 1,
          operatorId: 1,
          operatorName: 'admin',
          operationTime: new Date('2026-07-10T10:00:00Z'),
          operationType: 'create',
          entityType: 'device',
          entityId: 100,
          beforeData: null,
          afterData: '{"name":"dev-1"}',
          ipAddress: '127.0.0.1',
          deleted: false
        }
      ],
      total: 1,
      pageNum: filter.pageNum ?? 1,
      pageSize: filter.pageSize ?? 10
    })),
    findById: vi.fn(async (id: number) => ({
      id,
      operatorId: 1,
      operatorName: 'admin',
      operationTime: new Date('2026-07-10T10:00:00Z'),
      operationType: 'update',
      entityType: 'device',
      entityId: 100,
      beforeData: '{"name":"old"}',
      afterData: '{"name":"new"}',
      ipAddress: '127.0.0.1',
      deleted: false
    })),
    findAllForExport: vi.fn(async (filter: any) => [
      {
        id: 1,
        operatorName: 'admin',
        operationTime: new Date('2026-07-10T10:00:00Z'),
        operationType: 'create',
        entityType: 'device',
        entityId: 100
      }
    ])
  }))
}))

describe('OperationLog Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('POST /api/operation-logs 应该记录一条日志', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/operation-logs',
      headers: { Authorization: `Bearer ${token}` },
      payload: {
        operationType: 'create',
        entityType: 'device',
        entityId: 100,
        afterData: { name: 'dev-1' }
      }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.id).toBe(1)
    expect(body.data.operatorName).toBe('admin')
    expect(body.data.operationType).toBe('create')
    expect(body.data.afterData).toBe('{"name":"dev-1"}')
  })

  it('GET /api/operation-logs 应该分页查询', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/operation-logs?pageNum=1&pageSize=10&operationType=create',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list).toHaveLength(1)
    expect(body.data.total).toBe(1)
    expect(body.data.list[0].operationType).toBe('create')
    expect(body.data.list[0].entityType).toBe('device')
  })

  it('GET /api/operation-logs/:id 应该返回日志详情含变更前后快照', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/operation-logs/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.id).toBe(1)
    expect(body.data.beforeData).toBe('{"name":"old"}')
    expect(body.data.afterData).toBe('{"name":"new"}')
  })

  it('GET /api/operation-logs/export 应该返回 CSV', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/operation-logs/export?operationType=create',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers['content-type']).toContain('text/csv')
  })

  it('未认证应该返回401', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/operation-logs'
    })

    expect(response.statusCode).toBe(401)
  })
})
