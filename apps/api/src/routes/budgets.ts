import type { FastifyPluginAsync } from 'fastify'
import { requireAuth } from '../plugins/auth.js'
import { createBudgetSchema, updateBudgetSchema } from '@fintrack/validators'
import { getBudgetProgress } from '../services/budgetService.js'

const budgetRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /budgets — with live progress
  fastify.get('/', { preHandler: requireAuth }, async (request, reply) => {
    try {
      const progress = await getBudgetProgress(fastify.supabase, request.userId)
      return reply.send({ data: progress, error: null })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch budgets'
      return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message } })
    }
  })

  // POST /budgets
  fastify.post('/', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = createBudgetSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    const body = parsed.data
    const { data, error } = await fastify.supabase
      .from('budgets')
      .insert({
        user_id: request.userId,
        category_id: body.categoryId,
        name: body.name,
        amount: body.amount,
        period: body.period,
        start_date: body.startDate,
        end_date: body.endDate,
        rollover: body.rollover,
        alert_threshold: body.alertThreshold,
      })
      .select()
      .single()

    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })
    return reply.code(201).send({ data, error: null })
  })

  // PATCH /budgets/:id
  fastify.patch('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const parsed = updateBudgetSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    const body = parsed.data
    const { data, error } = await fastify.supabase
      .from('budgets')
      .update({
        ...(body.name !== undefined && { name: body.name }),
        ...(body.amount !== undefined && { amount: body.amount }),
        ...(body.period !== undefined && { period: body.period }),
        ...(body.endDate !== undefined && { end_date: body.endDate }),
        ...(body.rollover !== undefined && { rollover: body.rollover }),
        ...(body.alertThreshold !== undefined && { alert_threshold: body.alertThreshold }),
      })
      .eq('id', id)
      .eq('user_id', request.userId)
      .select()
      .single()

    if (error) return reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Budget not found' } })
    return reply.send({ data, error: null })
  })

  // DELETE /budgets/:id
  fastify.delete('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const { error } = await fastify.supabase
      .from('budgets')
      .delete()
      .eq('id', id)
      .eq('user_id', request.userId)

    if (error) return reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Budget not found' } })
    return reply.code(204).send()
  })
}

export default budgetRoutes
