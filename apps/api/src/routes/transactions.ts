import type { FastifyPluginAsync } from 'fastify'
import { requireAuth } from '../plugins/auth.js'
import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionFiltersSchema,
  nlParseSchema,
} from '@fintrack/validators'
import {
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../services/transactionService.js'
import { categorizeTransaction, parseNaturalLanguage } from '../services/aiService.js'

const transactionRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /transactions
  fastify.get('/', { preHandler: requireAuth }, async (request, reply) => {
    const filters = transactionFiltersSchema.safeParse(request.query)
    if (!filters.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: filters.error.flatten() } })
    }

    const { data, error, count } = await listTransactions(fastify.supabase, request.userId, filters.data)
    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })

    const { page, limit } = filters.data
    return reply.send({
      data,
      meta: { page, limit, total: count ?? 0, hasMore: (count ?? 0) > page * limit },
      error: null,
    })
  })

  // POST /transactions
  fastify.post('/', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = createTransactionSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    try {
      const transaction = await createTransaction(fastify.supabase, request.userId, parsed.data)
      return reply.code(201).send({ data: transaction, error: null })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create transaction'
      return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message } })
    }
  })

  // GET /transactions/:id
  fastify.get('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const { data, error } = await fastify.supabase
      .from('transactions')
      .select('*, categories(name, icon, color), accounts(name, type)')
      .eq('id', id)
      .eq('user_id', request.userId)
      .is('deleted_at', null)
      .single()

    if (error) return reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Transaction not found' } })
    return reply.send({ data, error: null })
  })

  // PATCH /transactions/:id
  fastify.patch('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const parsed = updateTransactionSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    try {
      const transaction = await updateTransaction(fastify.supabase, request.userId, id, parsed.data)
      return reply.send({ data: transaction, error: null })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update transaction'
      return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message } })
    }
  })

  // DELETE /transactions/:id
  fastify.delete('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    try {
      await deleteTransaction(fastify.supabase, request.userId, id)
      return reply.code(204).send()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete transaction'
      return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message } })
    }
  })

  // POST /transactions/parse — NL → structured transaction
  fastify.post('/parse', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = nlParseSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    const { data: categories } = await fastify.supabase
      .from('categories')
      .select('id, name, type')
      .or(`user_id.eq.${request.userId},is_system.eq.true`)

    const result = await parseNaturalLanguage({
      text: parsed.data.text,
      availableCategories: categories ?? [],
    })

    if (!result) {
      return reply.code(422).send({ data: null, error: { code: 'PARSE_FAILED', message: 'Could not parse the input' } })
    }

    return reply.send({ data: result, error: null })
  })

  // POST /transactions/:id/categorize — AI re-categorize
  fastify.post('/:id/categorize', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }

    const { data: tx } = await fastify.supabase
      .from('transactions')
      .select('description, merchant, amount')
      .eq('id', id)
      .eq('user_id', request.userId)
      .single()

    if (!tx) return reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Transaction not found' } })

    const { data: categories } = await fastify.supabase
      .from('categories')
      .select('id, name, type')
      .or(`user_id.eq.${request.userId},is_system.eq.true`)

    const result = await categorizeTransaction({
      description: tx.description,
      merchant: tx.merchant,
      amount: tx.amount,
      availableCategories: categories ?? [],
    })

    if (!result) {
      return reply.code(422).send({ data: null, error: { code: 'CATEGORIZE_FAILED', message: 'Could not categorize' } })
    }

    return reply.send({ data: result, error: null })
  })
}

export default transactionRoutes
