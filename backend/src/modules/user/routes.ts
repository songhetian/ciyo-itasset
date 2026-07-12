import type { FastifyInstance } from 'fastify'
import {
  userListQuerySchema,
  createUserSchema,
  updateUserSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema
} from './schema.js'
import { UserService } from './service.js'
import { UserRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import { registerCrudRoutes } from '../../lib/crud-routes.js'
import { mergeDataScopeWhere } from '../../lib/data-scope.js'

export default async function userRoutes(app: FastifyInstance) {
  const service = new UserService(new UserRepository(prisma))
  await registerCrudRoutes(app, {
    entityName: '用户',
    service,
    schemas: {
      listQuery: userListQuerySchema,
      create: createUserSchema,
      update: updateUserSchema
    },
    preprocessQuery: (query, user) => {
      const where = mergeDataScopeWhere(
        {},
        { userId: user.userId, deptId: user.deptId, dataScope: user.dataScope }
      )
      if (Object.keys(where).length > 0 && !query.deptId) {
        query.deptId = (where as any).deptId
      }
      return query
    }
  })

  // 重置密码
  app.put('/users/:id/reset-password', async (request, reply) => {
    const id = parseInt((request.params as any).id)
    const body = resetPasswordSchema.parse(request.body)
    await service.resetPassword(id, body.password)
    return reply.ok(null)
  })

  // 获取当前登录用户信息
  app.get('/users/profile', async (request, reply) => {
    const user = await service.getProfile(request.user.userId)
    return reply.ok(user)
  })

  // 更新当前登录用户基本信息
  app.put('/users/profile', async (request, reply) => {
    const body = updateProfileSchema.parse(request.body)
    const user = await service.updateProfile(request.user.userId, body)
    return reply.ok(user)
  })

  // 修改当前登录用户密码
  app.put('/users/profile/password', async (request, reply) => {
    const body = changePasswordSchema.parse(request.body)
    await service.changePassword(request.user.userId, body.oldPassword, body.newPassword)
    return reply.ok(null)
  })
}
