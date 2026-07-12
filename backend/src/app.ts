import Fastify, { type FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import websocket from '@fastify/websocket'
import {
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { registerResult } from './plugins/result.js'
import { registerErrorHandler } from './plugins/error-handler.js'
import { registerAuth } from './plugins/auth.js'
import { registerModules } from './modules/index.js'

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL ?? 'info' },
    ajv: { customOptions: { removeAdditional: false, coerceTypes: false } }
  })

  app.withTypeProvider<ZodTypeProvider>()
  app.setValidatorCompiler(validatorCompiler)

  await app.register(cors, { origin: true, credentials: true })
  await app.register(jwt, { secret: process.env.JWT_SECRET ?? 'dev-secret-change-me' })
  await registerResult(app)
  await registerAuth(app)
  await registerErrorHandler(app)

  app.get('/health', async () => ({ code: 200, msg: 'ok', data: null }))

  await app.register(registerModules, { prefix: '/api' })

  return app
}
