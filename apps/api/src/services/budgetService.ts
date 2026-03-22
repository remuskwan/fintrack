import type { SupabaseClient } from '@supabase/supabase-js'
import { getPeriodBounds } from '@fintrack/utils'
import type { BudgetPeriod } from '@fintrack/types'

export async function getBudgetProgress(supabase: SupabaseClient, userId: string) {
  const { data: budgets, error } = await supabase
    .from('budgets')
    .select('*, categories(name, icon, color)')
    .eq('user_id', userId)
    .or('end_date.is.null,end_date.gte.' + new Date().toISOString().split('T')[0])
    .order('created_at', { ascending: false })

  if (error) throw error

  const progressList = await Promise.all(
    budgets.map(async (budget) => {
      const { startDate, endDate } = getPeriodBounds(budget.period as BudgetPeriod)

      let query = supabase
        .from('transactions')
        .select('amount')
        .eq('user_id', userId)
        .eq('type', 'expense')
        .is('deleted_at', null)
        .gte('date', startDate)
        .lte('date', endDate)

      if (budget.category_id) {
        query = query.eq('category_id', budget.category_id)
      }

      const { data: txs } = await query
      const spent = Math.abs(txs?.reduce((sum, t) => sum + t.amount, 0) ?? 0)
      const percentUsed = budget.amount > 0 ? (spent / budget.amount) * 100 : 0

      return {
        budget: {
          id: budget.id,
          name: budget.name,
          amount: budget.amount,
          period: budget.period,
          categoryId: budget.category_id,
          categoryName: budget.categories?.name,
          alertThreshold: budget.alert_threshold,
        },
        spent,
        remaining: Math.max(0, budget.amount - spent),
        percentUsed,
        isOverBudget: spent > budget.amount,
      }
    }),
  )

  return progressList
}
