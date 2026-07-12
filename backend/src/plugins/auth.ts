import type { FastifyInstance, FastifyRequest } from 'fastify'

// 当前登录用户（JWT 解码后挂载到 request.user）
export interface AuthUser {
  userId: number
  username: string
  deptId?: number | null
  dataScope?: string | null
}

// 通过 @fastify/jwt 的 FastifyJWT 接口声明 jwtVerify 后 request.user 的类型，
// 避免与 @fastify/jwt 默认声明的 request.user 类型冲突
declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: AuthUser
  }
}

// 扩展 FastifyRequest 接口，提供类型安全的 request.user 访问
declare module 'fastify' {
  interface FastifyRequest {
    user: AuthUser
  }
}

// 公开路径（无需 JWT）
const PUBLIC_PATHS = ['/health', '/test-login', '/api/auth/login', '/api/auth/register']

function isPublic(url: string): boolean {
  return PUBLIC_PATHS.some((p) => url === p || url.startsWith(p + '/') || url.startsWith(p + '?'))
}

export async function registerAuth(app: FastifyInstance) {
  app.addHook('preHandler', async (request, reply) => {
    if (isPublic(request.url)) return
    try {
      await request.jwtVerify()
    } catch {
      return reply.fail(401, '未登录或登录已过期')
    }
  })
}
