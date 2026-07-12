import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { loginSchema } from './schema.js'
import { AuthService } from './service.js'

export default async function authRoutes(app: FastifyInstance) {
  const authService = new AuthService(app)
  const api = app.withTypeProvider<ZodTypeProvider>()

  // 公开路径（login/register）由全局 registerAuth 放行，其余走统一鉴权
  api.post('/login', {
    schema: { body: loginSchema }
  }, async (request, reply) => {
    const { username, password } = request.body
    const result = await authService.login(username, password)
    if (!result) {
      return reply.fail(401, '用户名或密码错误')
    }
    return reply.ok({ token: result.token })
  })

  api.get('/me', async (request, reply) => {
    try {
      const decoded = await request.jwtVerify<{ userId: number }>()
      const user = await authService.getMe(decoded.userId)
      if (!user) {
        return reply.fail(401, '用户不存在')
      }
      return reply.ok(user)
    } catch {
      return reply.fail(401, '未登录或登录已过期')
    }
  })
}
