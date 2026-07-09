import { buildApp } from './app.js'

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
