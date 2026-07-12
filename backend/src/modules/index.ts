import type { FastifyInstance } from 'fastify'
import authRoutes from './auth/routes.js'
import userRoutes from './user/routes.js'
import roleRoutes from './role/routes.js'
import deptRoutes from './dept/routes.js'
import categoryRoutes from './category/routes.js'
import deviceRoutes from './device/routes.js'
import accessoryRoutes from './accessory/routes.js'
import modelRoutes from './model/routes.js'
import brandRoutes from './brand/routes.js'
import failureRoutes from './failure/routes.js'
import maintenanceRoutes from './maintenance/routes.js'
import stocktakeRoutes from './stocktake/routes.js'
import statsRoutes from './stats/routes.js'
import allocationRoutes from './allocation/routes.js'
import applyRoutes from './apply/routes.js'
import deviceUpgradeRoutes from './device-upgrade/routes.js'
import accessoryBrandRoutes from './accessory-brand/routes.js'
import modelAccessoryRoutes from './model-accessory/routes.js'
import deviceAccessoryRoutes from './device-accessory/routes.js'
import operationLogRoutes from './operation-log/routes.js'
import menuRoutes from './menu/routes.js'
import dictTypeRoutes from './dict-type/routes.js'
import dictDataRoutes from './dict-data/routes.js'
import announcementRoutes from './announcement/routes.js'
import postRoutes from './post/routes.js'
import msgTemplateRoutes from './msg-template/routes.js'
import msgRoutes from './msg/routes.js'
import configRoutes from './config/routes.js'
import loginLogRoutes from './login-log/routes.js'
import customFieldRoutes from './custom-field/routes.js'
import customFormRoutes from './custom-form/routes.js'
import sysFileRoutes from './sys-file/routes.js'
import jobRoutes from './job/routes.js'
import jobLogRoutes from './job-log/routes.js'
import operLogRoutes from './oper-log/routes.js'

/**
 * 注册所有业务模块。
 * 模块路由统一挂在 /api 前缀下（见 app.ts），各自子前缀如下。
 * 新增模块：在此 import 并 register。
 */
export async function registerModules(app: FastifyInstance) {
  await app.register(authRoutes, { prefix: '/auth' })
  await app.register(userRoutes, { prefix: '/users' })
  await app.register(roleRoutes, { prefix: '/roles' })
  await app.register(deptRoutes, { prefix: '/depts' })
  await app.register(categoryRoutes, { prefix: '/categories' })
  await app.register(deviceRoutes, { prefix: '/devices' })
  await app.register(accessoryRoutes, { prefix: '/accessories' })
  await app.register(modelRoutes, { prefix: '/models' })
  await app.register(brandRoutes, { prefix: '/brands' })
  await app.register(failureRoutes, { prefix: '/failures' })
  await app.register(maintenanceRoutes, { prefix: '/maintenances' })
  await app.register(stocktakeRoutes, { prefix: '/stocktakes' })
  await app.register(statsRoutes, { prefix: '/stats' })
  await app.register(allocationRoutes, { prefix: '/allocations' })
  await app.register(applyRoutes, { prefix: '/applications' })
  await app.register(deviceUpgradeRoutes, { prefix: '/device-upgrades' })
  await app.register(accessoryBrandRoutes, { prefix: '/accessory-brands' })
  await app.register(modelAccessoryRoutes, { prefix: '/model-accessories' })
  await app.register(deviceAccessoryRoutes, { prefix: '/device-accessories' })
  await app.register(operationLogRoutes, { prefix: '/operation-logs' })
  await app.register(menuRoutes, { prefix: '/menus' })
  await app.register(dictTypeRoutes, { prefix: '/dict-types' })
  await app.register(dictDataRoutes, { prefix: '/dict-datas' })
  await app.register(announcementRoutes, { prefix: '/announcements' })
  await app.register(postRoutes, { prefix: '/posts' })
  await app.register(msgTemplateRoutes, { prefix: '/msg-templates' })
  await app.register(msgRoutes, { prefix: '/msgs' })
  await app.register(configRoutes, { prefix: '/configs' })
  await app.register(loginLogRoutes, { prefix: '/login-logs' })
  await app.register(customFieldRoutes, { prefix: '/custom-fields' })
  await app.register(customFormRoutes, { prefix: '/custom-forms' })
  await app.register(sysFileRoutes, { prefix: '/sys-files' })
  await app.register(operLogRoutes, { prefix: '/oper-logs' })
  await app.register(jobRoutes, { prefix: '/jobs' })
  await app.register(jobLogRoutes, { prefix: '/job-logs' })
}
