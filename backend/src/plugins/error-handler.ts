import type { FastifyInstance, FastifyError } from 'fastify'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { BusinessError } from '../lib/errors.js'
import { structuredLog } from '../lib/logger.js'

/**
 * 统一异常处理。
 * 响应格式严格遵循 domain.md 第3章 Result<T> = { code, msg, data }，
 * 错误码映射见 domain.md 第4章。
 */
export async function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error: FastifyError, request, reply) => {
    app.log.error(error)

    // 参数校验失败 → 400
    if (error instanceof ZodError) {
      const detail = error.errors
        .map((e) => `${e.path.join('.') || 'body'}: ${e.message}`)
        .join('; ')
      return reply.fail(400, `参数校验失败: ${detail}`)
    }

    // Prisma 错误码映射
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        case 'P2025': // Record not found
          return reply.fail(404, '记录不存在')
        case 'P2002': // Unique constraint violation
          return reply.fail(409, '数据已存在，请检查唯一性字段')
        case 'P2003': // Foreign key constraint failed
          return reply.fail(400, '关联数据不存在')
        case 'P2021': // Table does not exist
          return reply.fail(500, '数据库表不存在')
        default:
          structuredLog(app.log, 'error', 'error-handler', 'prisma-error',
            '数据库操作失败', { prismaCode: error.code })
          return reply.fail(500, '数据库操作失败')
      }
    }

    // 业务异常（携带 code）
    if (error instanceof BusinessError) {
      return reply.fail(error.code, error.message)
    }

    // Fastify/HTTP 状态码映射
    if (error.statusCode) {
      switch (error.statusCode) {
        case 401:
          return reply.fail(401, error.message || '未登录或登录已过期')
        case 403:
          return reply.fail(403, error.message || '权限不足')
        case 404:
          return reply.fail(404, error.message || '资源不存在')
        case 405:
          return reply.fail(405, error.message || '非法访问，请检查请求信息')
        case 416:
          return reply.fail(416, error.message || '需要验证码验证')
        default:
          return reply.fail(error.statusCode, error.message || '请求处理失败')
      }
    }

    // 兜底
    return reply.fail(500, '系统内部异常')
  })

  // 404 兜底 handler
  app.setNotFoundHandler((request, reply) => {
    return reply.fail(404, `资源不存在: ${request.method} ${request.url}`)
  })
}
