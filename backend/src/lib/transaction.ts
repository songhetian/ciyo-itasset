import type { PrismaClient } from '@prisma/client'
import { prisma } from './prisma.js'

type TransactionClient = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>

/**
 * 事务工具函数。
 * 用于包裹多步写操作，确保数据一致性。
 * 
 * @example
 * ```ts
 * const result = await withTransaction(async (tx) => {
 *   const failure = await tx.fault.create({ data: {...} })
 *   await tx.device.update({ where: { id }, data: { assetsStatus: 'repairing' } })
 *   return failure
 * })
 * ```
 */
export async function withTransaction<T>(
  fn: (tx: TransactionClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(fn)
}