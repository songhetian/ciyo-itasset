import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockTemplates = [
    { id: 1, templateName: '设备故障通知', templateCode: 'DEVICE_FAULT', templateContent: '您的设备{deviceName}发生故障', templateType: '1', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 2, templateName: '维修完成通知', templateCode: 'REPAIR_DONE', templateContent: '您的设备维修已完成', templateType: '2', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 3, templateName: '审批通知', templateCode: 'APPROVAL', templateContent: '您有一条待审批申请', templateType: '1', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null }
  ]

  return {
    MsgTemplateRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockTemplates]
        if (params.keyword) {
          const kw = params.keyword.toLowerCase()
          filtered = filtered.filter(t =>
            t.templateName.toLowerCase().includes(kw) ||
            t.templateCode.toLowerCase().includes(kw)
          )
        }
        if (params.templateType) {
          filtered = filtered.filter(t => t.templateType === params.templateType)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockTemplates.find(t => t.id === id) || null),
      findByTemplateCode: vi.fn(async (code: string) => mockTemplates.find(t => t.templateCode === code) || null),
      create: vi.fn(async (data: any) => ({ id: mockTemplates.length + 1, ...data, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const item = mockTemplates.find(t => t.id === id)
        return item ? { ...item, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockTemplates.findIndex(t => t.id === id)
        if (index > -1) {
          mockTemplates.splice(index, 1)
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

vi.mock('../../lib/code-generator.js', () => ({
  generateCode: vi.fn(async (entityType: string, prefix: string) => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    return `${prefix}-${dateStr}-0001`
  })
}))

describe('消息模板管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取消息模板列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msg-templates',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('搜索消息模板', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msg-templates?keyword=故障',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].templateName).toBe('设备故障通知')
  })

  it('按模板类型筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msg-templates?templateType=1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(2)
  })

  it('获取消息模板详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/msg-templates/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.templateName).toBe('设备故障通知')
  })

  it('创建消息模板(指定编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/msg-templates',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateName: '新模板', templateCode: 'NEW_TEMPLATE', templateContent: '模板内容', templateType: '1' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.templateName).toBe('新模板')
    expect(body.data.templateCode).toBe('NEW_TEMPLATE')
  })

  it('创建消息模板(自动生成编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/msg-templates',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateName: '自动编码模板', templateContent: '模板内容', templateType: '1' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.templateName).toBe('自动编码模板')
    expect(body.data.templateCode).toMatch(/^TPL-\d{8}-\d{4}$/)
  })

  it('更新消息模板', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/msg-templates/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateName: '更新后的模板名称' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除消息模板', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/msg-templates/2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
