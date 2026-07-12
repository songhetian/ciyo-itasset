import { ZodError } from 'zod'

/**
 * 业务异常。携带自定义错误码（对应 domain.md 第4章错误码体系）。
 * - code 500：前端统一拦截 toast
 * - code 510：前端不拦截，页面自行通过 code 判断处理
 */
export class BusinessError extends Error {
  code: number
  constructor(code: number, message: string) {
    super(message)
    this.name = 'BusinessError'
    this.code = code
  }
}

/** 业务异常：系统异常/业务失败（前端统一 toast） */
export const bizFail = (msg: string) => new BusinessError(500, msg)
/** 业务异常：特殊失败（前端不拦截） */
export const bizSpecialFail = (msg: string) => new BusinessError(510, msg)
/** 未授权 */
export const unauthorized = (msg = '未登录或登录已过期') => new BusinessError(401, msg)
/** 权限不足 */
export const forbidden = (msg = '权限不足') => new BusinessError(403, msg)
/** 资源不存在 */
export const notFound = (msg = '资源不存在') => new BusinessError(404, msg)

export { ZodError }
