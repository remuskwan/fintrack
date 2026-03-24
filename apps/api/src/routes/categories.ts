import type { FastifyPluginAsync } from 'fastify'
import { requireAuth } from '../plugins/auth.js'
import { createCategorySchema, updateCategorySchema } from '@fintrack/validators'

const categoryRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /categories (system + user's own)
  fastify.get('/', { preHandler: requireAuth }, async (request, reply) => {
    const { data, error } = await fastify.supabase
      .from('categories')
      .select('*')
      .or(`user_id.eq.${request.userId},is_system.eq.true`)
      .order('is_system', { ascending: false })
      .order('name', { ascending: true })

    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })
    return reply.send({ data, error: null })
  })

  // POST /categories
  fastify.post('/', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = createCategorySchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    const body = parsed.data
    const { data, error } = await fastify.supabase
      .from('categories')
      .insert({
        user_id: request.userId,
        name: body.name,
        type: body.type,
        icon: body.icon,
        color: body.color,
        parent_id: body.parentId,
        notes: body.notes,
        tags: body.tags ?? [],
      })
      .select()
      .single()

    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })
    return reply.code(201).send({ data, error: null })
  })

  // PATCH /categories/:id
  fastify.patch('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const parsed = updateCategorySchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.flatten() } })
    }

    // Cannot modify system categories
    const { data: existing } = await fastify.supabase
      .from('categories')
      .select('is_system, user_id')
      .eq('id', id)
      .single()

    if (!existing || existing.is_system || existing.user_id !== request.userId) {
      return reply.code(403).send({ data: null, error: { code: 'FORBIDDEN', message: 'Cannot modify this category' } })
    }

    const body = parsed.data
    const { data, error } = await fastify.supabase
      .from('categories')
      .update({
        ...(body.name !== undefined && { name: body.name }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.tags !== undefined && { tags: body.tags }),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })
    return reply.send({ data, error: null })
  })

  // DELETE /categories/:id
  fastify.delete('/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }

    const { data: existing } = await fastify.supabase
      .from('categories')
      .select('is_system, user_id')
      .eq('id', id)
      .single()

    if (!existing || existing.is_system || existing.user_id !== request.userId) {
      return reply.code(403).send({ data: null, error: { code: 'FORBIDDEN', message: 'Cannot delete this category' } })
    }

    // Null out category on affected transactions before deleting
    await fastify.supabase
      .from('transactions')
      .update({ category_id: null })
      .eq('category_id', id)
      .eq('user_id', request.userId)

    const { error } = await fastify.supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', request.userId)

    if (error) return reply.code(500).send({ data: null, error: { code: 'DB_ERROR', message: error.message } })
    return reply.code(204).send()
  })
}

export default categoryRoutes
