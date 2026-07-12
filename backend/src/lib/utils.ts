/**
 * 通用工具函数（对应 REFACTOR-PLAN 任务 4.3）
 */

/** 解析 ID 参数，校验为正整数 */
export function parseId(value: string | number): number {
  const id = typeof value === 'string' ? parseInt(value, 10) : value
  if (isNaN(id) || id <= 0) throw new Error('Invalid ID')
  return id
}

/** 格式化日期为 YYYY-MM-DD */
export function formatDate(date: Date | string): string {
  return new Date(date).toISOString().split('T')[0]
}

/**
 * 递归序列化：将 BigInt 转为字符串，避免 JSON 序列化报错。
 * 对应 domain.md 第3章 BigInt -> String 约定。
 */
export function serialize(value: unknown): unknown {
  if (typeof value === 'bigint') return value.toString()
  if (value === null || value === undefined) return value
  if (Array.isArray(value)) return value.map(serialize)
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = serialize(v)
    return out
  }
  return value
}
