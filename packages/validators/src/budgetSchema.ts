import { z } from 'zod'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')

export const budgetPeriodSchema = z.enum(['weekly', 'monthly', 'yearly'])

export const createBudgetSchema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().min(1).max(100),
  amount: z.number().positive(),
  period: budgetPeriodSchema,
  startDate: isoDate,
  endDate: isoDate.optional(),
  rollover: z.boolean().default(false),
  alertThreshold: z.number().min(0).max(100).default(80),
})

export const updateBudgetSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  amount: z.number().positive().optional(),
  period: budgetPeriodSchema.optional(),
  endDate: isoDate.optional(),
  rollover: z.boolean().optional(),
  alertThreshold: z.number().min(0).max(100).optional(),
})

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>
