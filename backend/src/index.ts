import dotenv from 'dotenv'
import { resolve } from 'node:path'
import { buildApp } from './app.js'

// 从项目根目录加载 .env（兼容本地开发和 Docker 环境）
dotenv.config({ path: resolve(import.meta.dirname, '../../.env') })

async function start() {
  const app = await buildApp()

  const port = parseInt(process.env.PORT || '3000')

  try {
    await app.listen({ port, host: '0.0.0.0' })
    app.log.info(`Server listening on ${port}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
