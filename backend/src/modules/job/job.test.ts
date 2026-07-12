import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockJobs = [
    { id: 1, jobName: '数据备份', jobGroup: 'DEFAULT', invokeTarget: 'backupTask.run()', cronExpression: '0 0 2 * * ?', misfirePolicy: '3', concurrent: true, status: true, startTime: null, endTime: null, createBy: 1, createTime: new Date(), updateBy: null, updateTime: null, remark: '每日凌晨2点备份数据' },
    { id: 2, jobName: '日志清理', jobGroup: 'SYSTEM', invokeTarget: 'logCleanTask.run()', cronExpression: '0 0 3 * * ?', misfirePolicy: '3', concurrent: false, status: false, startTime: null, endTime: null, createBy: 1, createTime: new Date(), updateBy: null, updateTime: null, remark: '每日凌晨3点清理日志' },
    { id: 3, jobName: '数据同步', jobGroup: 'DEFAULT', invokeTarget: 'syncTask.run()', cronExpression: '0 */30 * * * ?', misfirePolicy: '2', concurrent: true, status: true, startTime: null, endTime: null, createBy: 1, createTime: new Date(), updateBy: null, updateTime: null, remark: '每30分钟同步一次数据' }
  ]

  return {
    JobRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockJobs]
        if (params.jobName) {
          filtered = filtered.filter(j => j.jobName.includes(params.jobName))
        }
        if (params.jobGroup) {
          filtered = filtered.filter(j => j.jobGroup === params.jobGroup)
        }
        if (params.status !== undefined) {
          filtered = filtered.filter(j => j.status === params.status)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total, pageNum, pageSize }
      }),
      findById: vi.fn(async (id: number) => mockJobs.find(j => j.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockJobs.length + 1, ...data, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const job = mockJobs.find(j => j.id === id)
        return job ? { ...job, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockJobs.findIndex(j => j.id === id)
        if (index > -1) { mockJobs.splice(index, 1); return true }
        return false
      })
    }))
  }
})

vi.mock('../auth/service.js', () => ({
  AuthService: vi.fn().mockImplementation(() => ({
    getMe: vi.fn(async () => null)
  }))
}))

describe('定时任务管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取任务列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/jobs',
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
      url: '/api/jobs?jobName=备份',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].jobName).toBe('数据备份')
  })

  it('按任务组筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/jobs?jobGroup=SYSTEM',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].jobGroup).toBe('SYSTEM')
  })

  it('按状态筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/jobs?status=true',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBeGreaterThan(0)
    expect(body.data.list.every((j: any) => j.status === true)).toBe(true)
  })

  it('获取任务详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/jobs/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.jobName).toBe('数据备份')
  })

  it('创建任务', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/jobs',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobName: '报表生成', invokeTarget: 'reportTask.run()', cronExpression: '0 0 8 * * ?', remark: '每日早8点生成报表' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.jobName).toBe('报表生成')
  })

  it('更新任务', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/jobs/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ cronExpression: '0 0 1 * * ?' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除任务', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/jobs/3',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('立即执行任务', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/jobs/1/run',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('暂停任务', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/jobs/1/pause',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('恢复任务', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/jobs/1/resume',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
