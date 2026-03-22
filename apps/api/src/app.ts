import Fastify from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import authPlugin from './plugins/auth.js'
import supabasePlugin from './plugins/supabase.js'
import { registerRoutes } from './routes/index.js'
import { config } from './config.js'

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: config.NODE_ENV === 'production' ? 'warn' : 'info',
    },
  })

  // Plugins
  await app.register(cors, {
    origin: config.NODE_ENV === 'production' ? false : true,
    credentials: true,
  })

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  await app.register(authPlugin)
  await app.register(supabasePlugin)

  // Health check
  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }))

  // Routes
  await registerRoutes(app)

  // 404 handler
  app.setNotFoundHandler((_request, reply) => {
    reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Route not found' } })
  })

  // Error handler
  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error)
    reply.code(error.statusCode ?? 500).send({
      data: null,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    })
  })

  return app
}
