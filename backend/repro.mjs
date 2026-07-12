import { z } from 'zod'   // ESM zod (as server route modules)
import { convertZodToJsonSchema } from '/Users/song/Projects/ciyo-itasset/v2/node_modules/.pnpm/fastify-type-provider-zod@3.0.0_fastify@5.10.0_zod@3.23.8/node_modules/fastify-type-provider-zod/dist/src/zod-to-json.js'
const body = z.object({ username: z.string().min(1).max(30), password: z.string().min(1).max(100) })
console.log('CONVERTED:', JSON.stringify(convertZodToJsonSchema(body)))
