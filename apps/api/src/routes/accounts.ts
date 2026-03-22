import type { FastifyPluginAsync } from 'fastify'
import { requireAuth } from '../plugins/auth.js'
import { createAccountSchema, updateAccountSchema } from '@fintrack/validators'

const accountRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /accounts
  fastify.get('/', { preHandler: requireAuth }, async (request, reply) => {
    const { data, error } = await fastify.supabase
      .from('accounts')
      .select('*')
      .eq('user_id', request.userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: true })

    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })
    return reply.send({ data, error: null })
  })

  // GET /accounts/:id
  fastify.get('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const { data, error } = await fastify.supabase
      .from('accounts')
      .select('*')
      .eq('id', id)
      .eq('user_id', request.userId)
      .is('deleted_at', null)
      .single()

    if (error) return reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Account not found' } })
    return reply.send({ data, error: null })
  })

  // POST /accounts
  fastify.post('/', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = createAccountSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    const body = parsed.data
    const { data, error } = await fastify.supabase
      .from('accounts')
      .insert({
        user_id: request.userId,
        name: body.name,
        type: body.type,
        institution: body.institution,
        currency: body.currency,
        current_balance: body.currentBalance,
        is_asset: body.isAsset,
        color: body.color,
        icon: body.icon,
      })
      .select()
      .single()

    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })
    return reply.code(201).send({ data, error: null })
  })

  // PATCH /accounts/:id
  fastify.patch('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const parsed = updateAccountSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    const body = parsed.data
    const { data, error } = await fastify.supabase
      .from('accounts')
      .update({
        ...(body.name !== undefined && { name: body.name }),
        ...(body.institution !== undefined && { institution: body.institution }),
        ...(body.currentBalance !== undefined && { current_balance: body.currentBalance }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.isArchived !== undefined && { is_archived: body.isArchived }),
      })
      .eq('id', id)
      .eq('user_id', request.userId)
      .is('deleted_at', null)
      .select()
      .single()

    if (error) return reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Account not found' } })
    return reply.send({ data, error: null })
  })

  // DELETE /accounts/:id (soft delete)
  fastify.delete('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const { error } = await fastify.supabase
      .from('accounts')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', request.userId)

    if (error) return reply.code(404).send({ data: null, error: { code: 'NOT_FOUND', message: 'Account not found' } })
    return reply.code(204).send()
  })
}

export default accountRoutes
