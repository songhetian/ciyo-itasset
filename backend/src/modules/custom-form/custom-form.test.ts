import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockItems = [
    { id: 1, formName: '设备表单', formCode: 'device_form', formType: 'device', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 2, formName: '配件表单', formCode: 'accessory_form', formType: 'accessory', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 3, formName: '维修表单', formCode: 'repair_form', formType: 'repair', status: '1', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null }
  ]

  return {
    CustomFormRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockItems]
        if (params.formType) {
          filtered = filtered.filter(item => item.formType === params.formType)
        }
        if (params.formCode) {
          const kw = params.formCode.toLowerCase()
          filtered = filtered.filter(item => item.formCode.toLowerCase().includes(kw))
        }
        if (params.keyword) {
          const kw = params.keyword.toLowerCase()
          filtered = filtered.filter(item =>
            item.formName.toLowerCase().includes(kw) ||
            item.formCode.toLowerCase().includes(kw)
          )
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total, pageNum, pageSize }
      }),
      findById: vi.fn(async (id: number) => mockItems.find(item => item.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockItems.length + 1, ...data, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const item = mockItems.find(item => item.id === id)
        return item ? { ...item, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockItems.findIndex(item => item.id === id)
        if (index !== -1) {
          mockItems.splice(index, 1)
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

describe('自定义表单管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取自定义表单列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-forms',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按业务类型筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-forms?formType=device',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].formName).toBe('设备表单')
  })

  it('按关键字搜索', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-forms?keyword=配件',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].formName).toBe('配件表单')
  })

  it('获取自定义表单详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-forms/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.formName).toBe('设备表单')
  })

  it('创建自定义表单(指定编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/custom-forms',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ formName: '测试表单', formCode: 'test_form', formType: 'test' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.formName).toBe('测试表单')
    expect(body.data.formCode).toBe('test_form')
  })

  it('创建自定义表单(自动生成编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/custom-forms',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ formName: '自动编码表单', formType: 'test' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.formName).toBe('自动编码表单')
    expect(body.data.formCode).toMatch(/^FRM-\d{8}-\d{4}$/)
  })

  it('更新自定义表单', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/custom-forms/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ formName: '修改后的设备表单' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除自定义表单', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/custom-forms/2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
