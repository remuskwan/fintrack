import type { FastifyPluginAsync } from 'fastify'
import { requireAuth } from '../plugins/auth.js'
import { getCurrentNetWorth, createSnapshot, getNetWorthHistory } from '../services/netWorthService.js'

const netWorthRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /net-worth — live calculation
  fastify.get('/', { preHandler: requireAuth }, async (request, reply) => {
    try {
      const current = await getCurrentNetWorth(fastify.supabase, request.userId)
      return reply.send({ data: current, error: null })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to calculate net worth'
      return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message } })
    }
  })

  // GET /net-worth/history
  fastify.get('/history', { preHandler: requireAuth }, async (request, reply) => {
    const { days } = request.query as { days?: string }
    try {
      const history = await getNetWorthHistory(fastify.supabase, request.userId, Number(days ?? 90))
      return reply.send({ data: history, error: null })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch history'
      return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message } })
    }
  })

  // POST /net-worth/snapshot — manually trigger
  fastify.post('/snapshot', { preHandler: requireAuth }, async (request, reply) => {
    try {
      const snapshot = await createSnapshot(fastify.supabase, request.userId)
      return reply.code(201).send({ data: snapshot, error: null })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create snapshot'
      return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message } })
    }
  })
}

export default netWorthRoutes
