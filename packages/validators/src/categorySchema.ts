import { z } from 'zod'

export const categoryTypeSchema = z.enum(['expense', 'income', 'both'])

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  type: categoryTypeSchema,
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  parentId: z.string().uuid().optional(),
  notes: z.string().max(500).optional(),
  tags: z.array(z.string().max(50)).default([]),
})

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  notes: z.string().max(500).optional(),
  tags: z.array(z.string().max(50)).optional(),
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
