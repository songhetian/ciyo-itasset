import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { loginSchema, loginResponseSchema, meResponseSchema } from './schema.js'
import { AuthService } from './service.js'

export default async function authRoutes(app: FastifyInstance) {
  const authService = new AuthService(app)

  const api = app.withTypeProvider<ZodTypeProvider>()

  api.post('/login', {
    schema: {
      body: loginSchema,
      response: {
        200: loginResponseSchema
      }
    }
  }, async (request, reply) => {
    const { username, password } = request.body
    const result = await authService.login(username, password)

    if (!result) {
      return reply.status(401).send({ error: 'Invalid credentials' })
    }

    return { token: result.token }
  })

  api.get('/me', {
    schema: {
      response: {
        200: meResponseSchema
      }
    }
  }, async (request, reply) => {
    try {
      const decoded = await request.jwtVerify<{ userId: number }>()
      const user = await authService.getMe(decoded.userId)

      if (!user) {
        return reply.status(401).send({ error: 'User not found' })
      }

      return user
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' })
    }
  })
}
