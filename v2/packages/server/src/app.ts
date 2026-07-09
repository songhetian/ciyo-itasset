import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import dotenv from 'dotenv'
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider
} from 'fastify-type-provider-zod'
import { registerErrorHandler } from './plugins/error-handler.js'

dotenv.config()

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info'
    }
  }).withTypeProvider<ZodTypeProvider>()

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  await registerErrorHandler(app)

  await app.register(cors, {
    origin: true,
    credentials: true
  })

  await app.register(jwt, {
    secret: process.env.JWT_SECRET || 'default-secret'
  })

  app.get('/health', async () => {
    return { status: 'ok' }
  })

  return app
}
