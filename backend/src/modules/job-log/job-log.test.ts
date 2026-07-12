import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockJobLogs = [
    { id: 1, jobName: '数据备份', jobGroup: 'DEFAULT', invokeTarget: 'backupTask.run()', jobMessage: '备份完成', status: '0', exceptionInfo: '', createTime: new Date() },
    { id: 2, jobName: '日志清理', jobGroup: 'SYSTEM', invokeTarget: 'logCleanTask.run()', jobMessage: '执行失败', status: '1', exceptionInfo: '磁盘空间不足', createTime: new Date() },
    { id: 3, jobName: '数据同步', jobGroup: 'DEFAULT', invokeTarget: 'syncTask.run()', jobMessage: '同步完成', status: '0', exceptionInfo: '', createTime: new Date() }
  ]

  return {
    JobLogRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockJobLogs]
        if (params.jobName) {
          filtered = filtered.filter(j => j.jobName.includes(params.jobName))
        }
        if (params.status) {
          filtered = filtered.filter(j => j.status === params.status)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total, pageNum, pageSize }
      }),
      findById: vi.fn(async (id: number) => mockJobLogs.find(j => j.id === id) || null),
      remove: vi.fn(async (id: number) => {
        const index = mockJobLogs.findIndex(j => j.id === id)
        if (index > -1) { mockJobLogs.splice(index, 1); return true }
        return false
      }),
      clear: vi.fn(async () => {
        const count = mockJobLogs.length
        mockJobLogs.length = 0
        return count
      })
    }))
  }
})

vi.mock('../auth/service.js', () => ({
  AuthService: vi.fn().mockImplementation(() => ({
    getMe: vi.fn(async () => null)
  }))
}))

describe('定时任务日志', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取日志列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/job-logs',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按任务名称搜索', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/job-logs?jobName=备份',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].jobName).toBe('数据备份')
  })

  it('按状态筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/job-logs?status=1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBeGreaterThan(0)
    expect(body.data.list.every((j: any) => j.status === '1')).toBe(true)
  })

  it('获取日志详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/job-logs/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.jobName).toBe('数据备份')
  })

  it('删除日志', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/job-logs/3',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('清空日志', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/job-logs/clear',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.count).toBeDefined()
  })
})
