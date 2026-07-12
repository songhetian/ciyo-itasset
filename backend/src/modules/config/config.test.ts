import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockConfigs = [
    { id: 1, configName: '系统标题', configKey: 'sys.title', configValue: 'CIYO资产管理系统', configType: 'Y', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '系统显示标题' },
    { id: 2, configName: '每页显示条数', configKey: 'sys.pageSize', configValue: '20', configType: 'N', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '默认分页大小' },
    { id: 3, configName: '上传文件大小', configKey: 'sys.uploadSize', configValue: '10', configType: 'N', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '上传文件最大大小(MB)' }
  ]

  return {
    ConfigRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockConfigs]
        if (params.configName) {
          filtered = filtered.filter(c => c.configName.includes(params.configName))
        }
        if (params.configKey) {
          filtered = filtered.filter(c => c.configKey.includes(params.configKey))
        }
        if (params.configType) {
          filtered = filtered.filter(c => c.configType === params.configType)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockConfigs.find(c => c.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockConfigs.length + 1, ...data, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const config = mockConfigs.find(c => c.id === id)
        return config ? { ...config, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockConfigs.findIndex(c => c.id === id)
        if (index > -1) {
          mockConfigs.splice(index, 1)
          return true
        }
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

describe('参数配置', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取参数配置列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/configs',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按参数名称搜索', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/configs?configName=系统',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].configName).toBe('系统标题')
  })

  it('按参数键名搜索', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/configs?configKey=pageSize',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].configKey).toBe('sys.pageSize')
  })

  it('按类型筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/configs?configType=Y',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].configType).toBe('Y')
  })

  it('获取参数配置详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/configs/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.configName).toBe('系统标题')
  })

  it('创建参数配置', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/configs',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ configName: '测试参数', configKey: 'test.key', configValue: 'test-value', configType: 'N' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.configName).toBe('测试参数')
  })

  it('更新参数配置', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/configs/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ configValue: '新的系统标题' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除参数配置', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/configs/2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
