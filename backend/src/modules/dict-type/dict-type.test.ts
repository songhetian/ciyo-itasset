import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockDictTypes = [
    { id: 1, dictName: '用户性别', dictType: 'sys_user_sex', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '用户性别列表' },
    { id: 2, dictName: '菜单状态', dictType: 'sys_show_hide', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '菜单状态列表' },
    { id: 3, dictName: '系统开关', dictType: 'sys_normal_disable', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '系统开关列表' }
  ]

  return {
    DictTypeRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockDictTypes]
        if (params.dictName) {
          filtered = filtered.filter(d => d.dictName.includes(params.dictName))
        }
        if (params.dictType) {
          filtered = filtered.filter(d => d.dictType.includes(params.dictType))
        }
        if (params.status !== undefined && params.status !== null && params.status !== '') {
          filtered = filtered.filter(d => d.status === params.status)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockDictTypes.find(d => d.id === id) || null),
      findByDictType: vi.fn(async (dictType: string) => mockDictTypes.find(d => d.dictType === dictType) || null),
      create: vi.fn(async (data: any) => ({ id: mockDictTypes.length + 1, ...data, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const dictType = mockDictTypes.find(d => d.id === id)
        return dictType ? { ...dictType, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockDictTypes.findIndex(d => d.id === id)
        if (index !== -1) {
          mockDictTypes.splice(index, 1)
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

describe('字典类型管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取字典类型列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dict-types',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('搜索字典类型', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dict-types?dictName=性别',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].dictName).toBe('用户性别')
  })

  it('获取字典类型详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dict-types/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.dictName).toBe('用户性别')
  })

  it('创建字典类型', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/dict-types',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dictName: '通知类型', dictType: 'sys_notice_type', remark: '通知类型列表' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.dictName).toBe('通知类型')
  })

  it('更新字典类型', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/dict-types/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dictName: '用户性别修改' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除字典类型', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/dict-types/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
