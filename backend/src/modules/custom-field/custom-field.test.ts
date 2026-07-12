import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockItems = [
    { id: 1, formId: 1, fieldKey: 'name', fieldLabel: '名称', fieldType: 'input', fieldProps: null, fieldRules: null, fieldSort: 1, isRequired: '1', isUnique: '0', isSearch: '1', isEdit: '1', isShow: '1', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 2, formId: 1, fieldKey: 'amount', fieldLabel: '数量', fieldType: 'number', fieldProps: null, fieldRules: null, fieldSort: 2, isRequired: '0', isUnique: '0', isSearch: '0', isEdit: '1', isShow: '1', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null },
    { id: 3, formId: 2, fieldKey: 'remark', fieldLabel: '备注', fieldType: 'textarea', fieldProps: null, fieldRules: null, fieldSort: 1, isRequired: '0', isUnique: '0', isSearch: '0', isEdit: '1', isShow: '1', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null }
  ]

  return {
    CustomFieldRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockItems]
        if (params.formId) {
          filtered = filtered.filter(item => item.formId === params.formId)
        }
        if (params.fieldKey) {
          const kw = params.fieldKey.toLowerCase()
          filtered = filtered.filter(item => item.fieldKey.toLowerCase().includes(kw))
        }
        if (params.keyword) {
          const kw = params.keyword.toLowerCase()
          filtered = filtered.filter(item =>
            item.fieldLabel.toLowerCase().includes(kw) ||
            item.fieldKey.toLowerCase().includes(kw)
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

describe('自定义字段管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取自定义字段列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-fields',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按表单ID筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-fields?formId=1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(2)
  })

  it('按关键字搜索', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-fields?keyword=名称',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].fieldLabel).toBe('名称')
  })

  it('获取自定义字段详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/custom-fields/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.fieldLabel).toBe('名称')
  })

  it('创建自定义字段(指定编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/custom-fields',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ formId: 1, fieldKey: 'test_field', fieldLabel: '测试字段', fieldType: 'input' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.fieldLabel).toBe('测试字段')
    expect(body.data.fieldKey).toBe('test_field')
  })

  it('创建自定义字段(自动生成编码)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/custom-fields',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ formId: 1, fieldLabel: '自动编码字段', fieldType: 'input' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.fieldLabel).toBe('自动编码字段')
    expect(body.data.fieldKey).toMatch(/^FLD-\d{8}-\d{4}$/)
  })

  it('更新自定义字段', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/custom-fields/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fieldLabel: '修改后的名称' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除自定义字段', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/custom-fields/2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
