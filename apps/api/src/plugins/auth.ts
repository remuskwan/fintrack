import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'
import type { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import { config } from '../config.js'

const authPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(jwt, {
    secret: config.SUPABASE_JWT_PUBLIC_KEY,
    verify: { algorithms: ['RS256'] },
  })

  // Decorate with authenticate helper
  fastify.decorate(
    'authenticate',
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        await request.jwtVerify()
        request.userId = request.user.sub
      } catch (err) {
        reply.code(401).send({ data: null, error: { code: 'UNAUTHORIZED', message: 'Invalid or missing token' } })
      }
    },
  )
}

export default fp(authPlugin, { name: 'auth' })

// Shorthand preHandler for protected routes
export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify()
    request.userId = request.user.sub
  } catch {
    reply.code(401).send({ data: null, error: { code: 'UNAUTHORIZED', message: 'Invalid or missing token' } })
  }
}
