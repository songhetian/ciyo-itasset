import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => ({
  MenuRepository: vi.fn().mockImplementation(() => ({
    findAll: vi.fn(async () => ({
      list: [
        { id: 1, menuName: '系统管理', parentId: 0, orderNum: 1, path: '/system', component: '', query: '', isFrame: '1', isCache: '0', menuType: 'M', visible: '0', status: '0', perms: '', icon: 'settings', remark: null, createTime: new Date(), updateTime: null },
        { id: 2, menuName: '用户管理', parentId: 1, orderNum: 1, path: '/users', component: '', query: '', isFrame: '1', isCache: '0', menuType: 'C', visible: '0', status: '0', perms: 'system:user:list', icon: 'user', remark: null, createTime: new Date(), updateTime: null },
        { id: 3, menuName: '新增', parentId: 2, orderNum: 1, path: '', component: '', query: '', isFrame: '1', isCache: '0', menuType: 'F', visible: '0', status: '0', perms: 'system:user:add', icon: '', remark: null, createTime: new Date(), updateTime: null }
      ],
      total: 3,
      pageNum: 1,
      pageSize: 10
    })),
    findAllForTree: vi.fn(async () => [
      { id: 1, menuName: '系统管理', parentId: 0, orderNum: 1, path: '/system', component: '', query: '', isFrame: '1', isCache: '0', menuType: 'M', visible: '0', status: '0', perms: '', icon: 'settings', remark: null, createTime: new Date(), updateTime: null },
      { id: 2, menuName: '用户管理', parentId: 1, orderNum: 1, path: '/users', component: '', query: '', isFrame: '1', isCache: '0', menuType: 'C', visible: '0', status: '0', perms: 'system:user:list', icon: 'user', remark: null, createTime: new Date(), updateTime: null },
      { id: 3, menuName: '新增', parentId: 2, orderNum: 1, path: '', component: '', query: '', isFrame: '1', isCache: '0', menuType: 'F', visible: '0', status: '0', perms: 'system:user:add', icon: '', remark: null, createTime: new Date(), updateTime: null }
    ]),
    create: vi.fn(async (data: any) => ({
      id: 99,
      ...data,
      createTime: new Date(),
      updateTime: null
    })),
    findById: vi.fn(async (id: number) => ({
      id,
      menuName: '测试菜单',
      parentId: 0,
      orderNum: 1,
      path: '/test',
      component: '',
      query: '',
      isFrame: '1',
      isCache: '0',
      menuType: 'M',
      visible: '0',
      status: '0',
      perms: 'test:list',
      icon: '',
      remark: null,
      createTime: new Date(),
      updateTime: null
    })),
    update: vi.fn(async (id: number, data: any) => ({
      id,
      ...data,
      createTime: new Date(),
      updateTime: new Date()
    })),
    remove: vi.fn(async () => true)
  }))
}))

describe('Menu Module', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('GET /api/menus/tree 应该返回菜单树', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/menus/tree',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(Array.isArray(body.data)).toBe(true)
    expect(body.data.length).toBeGreaterThan(0)
    expect(body.data[0].menuName).toBe('系统管理')
    expect(body.data[0].children.length).toBe(1)
    expect(body.data[0].children[0].menuName).toBe('用户管理')
  })

  it('GET /api/menus 应该返回菜单列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/menus',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(Array.isArray(body.data.list)).toBe(true)
    expect(body.data.total).toBe(3)
  })

  it('POST /api/menus 应该创建菜单', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/menus',
      headers: { Authorization: `Bearer ${token}` },
      payload: {
        menuName: '测试菜单',
        menuType: 'M',
        parentId: 0,
        orderNum: 1,
        path: '/test',
        component: '',
        perms: 'test:list'
      }
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.menuName).toBe('测试菜单')
    expect(body.data.perms).toBe('test:list')
  })

  it('未认证应该返回401', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/menus/tree'
    })

    expect(response.statusCode).toBe(401)
  })
})
