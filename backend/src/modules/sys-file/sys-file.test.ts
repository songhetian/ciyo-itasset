import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => {
  const mockFiles = [
    { id: 1, originName: 'test.pdf', fileName: '123_test.pdf', filePath: '/uploads/123_test.pdf', fileSize: 102400, fileType: 'application/pdf', fileExt: 'pdf', bucketName: 'default', status: '0', createBy: 1, createTime: new Date(), updateTime: null, updateBy: null },
    { id: 2, originName: 'image.png', fileName: '456_image.png', filePath: '/uploads/456_image.png', fileSize: 204800, fileType: 'image/png', fileExt: 'png', bucketName: 'default', status: '0', createBy: 1, createTime: new Date(), updateTime: null, updateBy: null },
    { id: 3, originName: 'doc.docx', fileName: '789_doc.docx', filePath: '/uploads/789_doc.docx', fileSize: 51200, fileType: 'application/msword', fileExt: 'docx', bucketName: 'default', status: '0', createBy: 2, createTime: new Date(), updateTime: null, updateBy: null }
  ]

  return {
    SysFileRepository: vi.fn().mockImplementation(() => ({
      findAll: vi.fn(async (params: any) => {
        let filtered = [...mockFiles]
        if (params.originName) {
          const kw = params.originName.toLowerCase()
          filtered = filtered.filter(f => f.originName?.toLowerCase().includes(kw))
        }
        if (params.fileType) {
          filtered = filtered.filter(f => f.fileType === params.fileType)
        }
        if (params.createBy) {
          filtered = filtered.filter(f => f.createBy === params.createBy)
        }
        const total = filtered.length
        const pageNum = params.pageNum || 1
        const pageSize = params.pageSize || 10
        const list = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)
        return { list, total }
      }),
      findById: vi.fn(async (id: number) => mockFiles.find(f => f.id === id) || null),
      create: vi.fn(async (data: any) => ({ id: mockFiles.length + 1, ...data, status: '0', createTime: new Date(), updateTime: null })),
      remove: vi.fn(async (id: number) => {
        const index = mockFiles.findIndex(f => f.id === id)
        if (index > -1) {
          mockFiles.splice(index, 1)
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

describe('文件管理', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取文件列表', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/sys-files',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.total).toBeGreaterThan(0)
  })

  it('按文件名搜索', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/sys-files?originName=pdf',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].originName).toBe('test.pdf')
  })

  it('按文件类型筛选', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/sys-files?fileType=image/png',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.list.length).toBe(1)
    expect(body.data.list[0].originName).toBe('image.png')
  })

  it('获取文件详情', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/sys-files/1',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.originName).toBe('test.pdf')
  })

  it('上传文件', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/sys-files/upload',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ originName: 'newfile.txt', fileSize: 1000, fileType: 'text/plain', fileExt: 'txt' })
    })

    expect(response.statusCode).toBe(201)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.originName).toBe('newfile.txt')
  })

  it('删除文件', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/api/sys-files/2',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
  })
})
