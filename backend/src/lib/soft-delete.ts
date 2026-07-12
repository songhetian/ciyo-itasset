export function withSoftDelete<T extends Record<string, unknown>>(where: T): T & { deleted: boolean } {
  return { ...where, deleted: false }
}

export function withSystemSoftDelete<T extends Record<string, unknown>>(where: T): T & { delFlag: string } {
  return { ...where, delFlag: '0' }
}
