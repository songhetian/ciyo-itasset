import type { FastifyInstance } from 'fastify'
import { ZodError } from 'zod'

export async function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    app.log.error(error)

    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      })
    }

    if (error.statusCode) {
      return reply.status(error.statusCode).send({
        error: error.message
      })
    }

    return reply.status(500).send({
      error: 'Internal server error'
    })
  })
}
