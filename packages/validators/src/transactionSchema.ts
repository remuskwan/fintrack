import { z } from 'zod'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')

export const transactionTypeSchema = z.enum(['expense', 'income', 'transfer'])

export const createTransactionSchema = z.object({
  accountId: z.string().uuid(),
  categoryId: z.string().uuid().optional(),
  amount: z.number().refine((v) => v !== 0, 'Amount cannot be zero'),
  currency: z.string().length(3).default('USD'),
  description: z.string().min(1).max(255),
  notes: z.string().max(1000).optional(),
  date: isoDate,
  type: transactionTypeSchema,
  merchant: z.string().max(100).optional(),
  tags: z.array(z.string().max(50)).default([]),
})

export const updateTransactionSchema = z.object({
  categoryId: z.string().uuid().optional(),
  amount: z.number().refine((v) => v !== 0, 'Amount cannot be zero').optional(),
  description: z.string().min(1).max(255).optional(),
  notes: z.string().max(1000).optional(),
  date: isoDate.optional(),
  merchant: z.string().max(100).optional(),
  tags: z.array(z.string().max(50)).optional(),
  isReviewed: z.boolean().optional(),
})

export const transactionFiltersSchema = z.object({
  accountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  type: transactionTypeSchema.optional(),
  startDate: isoDate.optional(),
  endDate: isoDate.optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export const nlParseSchema = z.object({
  text: z.string().min(1).max(500),
})

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>
export type TransactionFilters = z.infer<typeof transactionFiltersSchema>
