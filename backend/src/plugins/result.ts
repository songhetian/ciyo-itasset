import type { FastifyInstance, FastifyReply } from 'fastify'
import { serialize } from '../lib/utils.js'

// 统一返回格式：Result<T> = { code, msg, data }
// 与 domain.md 第3章保持一致，BigInt 在响应时序列化为字符串（对应原 Long->String 约定）
declare module 'fastify' {
  interface FastifyReply {
    /** 成功，带数据 */
    ok<T>(data?: T, msg?: string): FastifyReply
    /** 创建成功，返回 201 */
    created<T>(data?: T, msg?: string): FastifyReply
    /** 成功，分页数据 */
    page<T>(records: T[], total: bigint | number, size: bigint | number, current: bigint | number, msg?: string): FastifyReply
    /** 失败，code>=400 时同步 HTTP 状态码 */
    fail(code: number, msg: string): FastifyReply
  }
}

// serialize 已迁移至 lib/utils.ts（任务 4.3）

export async function registerResult(app: FastifyInstance) {
  app.decorateReply('ok', function (this: FastifyReply, data: unknown = null, msg = 'success') {
    return this.code(200).send({ code: 200, msg, data: serialize(data) })
  })

  app.decorateReply('created', function (this: FastifyReply, data: unknown = null, msg = 'created') {
    return this.code(201).send({ code: 200, msg, data: serialize(data) })
  })

  app.decorateReply('page', function (
    this: FastifyReply,
    records: unknown[],
    total: bigint | number,
    size: bigint | number,
    current: bigint | number,
    msg = 'success'
  ) {
    return this.code(200).send({
      code: 200,
      msg,
      data: serialize({ records, total, size, current })
    })
  })

  app.decorateReply('fail', function (this: FastifyReply, code: number, msg: string) {
    const httpStatus = code >= 400 && code < 600 ? code : 500
    return this.code(httpStatus).send({ code, msg, data: null })
  })
}
