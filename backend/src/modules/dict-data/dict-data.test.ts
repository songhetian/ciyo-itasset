import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockDictDatas = [
    { id: 1, dictSort: 1, dictLabel: '男', dictValue: '0', dictType: 'sys_user_sex', cssClass: null, listClass: null, isDefault: 'Y', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '性别男' },
    { id: 2, dictSort: 2, dictLabel: '女', dictValue: '1', dictType: 'sys_user_sex', cssClass: null, listClass: null, isDefault: 'N', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '性别女' },
    { id: 3, dictSort: 3, dictLabel: '未知', dictValue: '2', dictType: 'sys_user_sex', cssClass: null, listClass: null, isDefault: 'N', status: '0', createTime: new Date(), updateTime: null, createBy: 1, updateBy: null, remark: '性别未知' }
  ]

  return {
    DictDataRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockDictDatas]
        if (params.dictType) {
          filtered = filtered.filter(d => d.dictType.includes(params.dictType))
        }
        if (params.dictLabel) {
          filtered = filtered.filter(d => d.dictLabel.includes(params.dictLabel))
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
      findById: vi.fn(async (id: number) => mockDictDatas.find(d => d.id === id) || null),
      findByDictType: vi.fn(async (dictType: string) => mockDictDatas.filter(d => d.dictType === dictType && d.status === '0')),
      create: vi.fn(async (data: any) => ({ id: mockDictDatas.length + 1, ...data, createTime: new Date(), updateTime: null })),
      update: vi.fn(async (id: number, data: any) => {
        const dictData = mockDictDatas.find(d => d.id === id)
        return dictData ? { ...dictData, ...data, updateTime: new Date() } : null
      }),
      remove: vi.fn(async (id: number) => {
        const index = mockDictDatas.findIndex(d => d.id === id)
        if (index !== -1) {
          mockDictDatas.splice(index, 1)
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

describe('字典数据管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取字典数据列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dict-datas',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按字典类型查询数据', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dict-datas/type/sys_user_sex',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(Array.isArray(body.data)).toBe(true)
    expect(body.data.length).toBeGreaterThan(0)
  })

  it('搜索字典数据', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dict-datas?dictLabel=男',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].dictLabel).toBe('男')
  })

  it('获取字典数据详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/dict-datas/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.dictLabel).toBe('男')
  })

  it('创建字典数据', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/dict-datas',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dictLabel: '保密', dictValue: '3', dictType: 'sys_user_sex', dictSort: 4 })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.dictLabel).toBe('保密')
  })

  it('更新字典数据', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/dict-datas/1',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dictLabel: '男性' })
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })

  it('删除字典数据', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/dict-datas/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
