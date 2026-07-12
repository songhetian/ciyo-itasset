/**
 * 数据权限工具函数
 * 根据用户的数据权限范围生成查询条件
 */
export interface DataScopeContext {
  userId: number
  deptId?: number | null
  dataScope?: string | null
}

/**
 * 判断用户是否为全部数据权限
 */
export function hasAllDataScope(ctx: DataScopeContext): boolean {
  return ctx.dataScope === '1' || ctx.dataScope === null || ctx.dataScope === undefined
}

/**
 * 获取数据权限过滤条件
 * @param ctx 用户数据权限上下文
 * @param deptIdField 部门ID字段名（默认 'deptId'）
 * @returns Prisma where 条件对象
 */
export function getDataScopeWhere(
  ctx: DataScopeContext,
  deptIdField: string = 'deptId'
): Record<string, unknown> {
  if (hasAllDataScope(ctx)) {
    return {}
  }

  switch (ctx.dataScope) {
    case '3': // 本部门
    case '4': // 本部门及以下（简化处理为仅本部门）
    case '2': // 自定义（简化处理为仅本部门）
    default:
      if (ctx.deptId !== null && ctx.deptId !== undefined) {
        return { [deptIdField]: ctx.deptId }
      }
      return {}
  }
}

/**
 * 将数据权限条件合并到现有查询条件中
 */
export function mergeDataScopeWhere(
  existingWhere: Record<string, unknown>,
  ctx: DataScopeContext,
  deptIdField: string = 'deptId'
): Record<string, unknown> {
  const scopeWhere = getDataScopeWhere(ctx, deptIdField)
  if (Object.keys(scopeWhere).length === 0) {
    return existingWhere
  }
  return { ...existingWhere, ...scopeWhere }
}
