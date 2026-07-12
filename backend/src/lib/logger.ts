import type { FastifyBaseLogger } from 'fastify'

export function structuredLog(
  logger: FastifyBaseLogger,
  level: 'info' | 'warn' | 'error',
  module: string,
  action: string,
  message: string,
  meta?: Record<string, unknown>
) {
  logger[level]({ module, action, message, ...meta })
}
