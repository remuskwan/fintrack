import type { FastifyPluginAsync } from 'fastify'
import { requireAuth } from '../plugins/auth.js'
import { getPeriodBounds } from '@fintrack/utils'
import { getCurrentNetWorth } from '../services/netWorthService.js'
import { generateInsights } from '../services/aiService.js'

const dashboardRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /dashboard — aggregated summary
  fastify.get('/', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.userId
    const { startDate, endDate } = getPeriodBounds('monthly')

    // Run all queries in parallel
    const [txResult, netWorthResult, historyResult, budgetResult] = await Promise.all([
      fastify.supabase
        .from('transactions')
        .select('amount, type, category_id, categories(name)')
        .eq('user_id', userId)
        .eq('is_deleted', false)
        .is('deleted_at', null)
        .gte('date', startDate)
        .lte('date', endDate),

      getCurrentNetWorth(fastify.supabase, userId),

      fastify.supabase
        .from('net_worth_snapshots')
        .select('net_worth, snapshot_date')
        .eq('user_id', userId)
        .order('snapshot_date', { ascending: false })
        .limit(2),

      fastify.supabase
        .from('budgets')
        .select('id, name, amount, period, category_id, alert_threshold')
        .eq('user_id', userId)
        .or(`end_date.is.null,end_date.gte.${endDate}`),
    ])

    const transactions = txResult.data ?? []
    const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expenses = Math.abs(transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0))

    // Top expense categories
    const categoryTotals: Record<string, { name: string; amount: number }> = {}
    for (const tx of transactions.filter((t) => t.type === 'expense')) {
      const catId = tx.category_id ?? 'uncategorized'
      const catName = (tx.categories as { name: string } | null)?.name ?? 'Uncategorized'
      if (!categoryTotals[catId]) categoryTotals[catId] = { name: catName, amount: 0 }
      categoryTotals[catId].amount += Math.abs(tx.amount)
    }

    const topCategories = Object.entries(categoryTotals)
      .map(([categoryId, { name, amount }]) => ({
        categoryId,
        categoryName: name,
        amount,
        percent: expenses > 0 ? (amount / expenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)

    // Net worth change
    const snapshots = historyResult.data ?? []
    const prevNetWorth = snapshots[1]?.net_worth ?? netWorthResult.netWorth
    const netWorthChange = netWorthResult.netWorth - prevNetWorth

    // Recent transactions
    const { data: recentTxs } = await fastify.supabase
      .from('transactions')
      .select('id, description, amount, date, categories(name)')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5)

    return reply.send({
      data: {
        currentMonth: {
          income,
          expenses,
          savings: income - expenses,
          savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0,
        },
        netWorth: {
          current: netWorthResult.netWorth,
          changeAmount: netWorthChange,
          changePercent: prevNetWorth !== 0 ? (netWorthChange / Math.abs(prevNetWorth)) * 100 : 0,
        },
        topExpenseCategories: topCategories,
        recentTransactions: (recentTxs ?? []).map((t) => ({
          id: t.id,
          description: t.description,
          amount: t.amount,
          date: t.date,
          categoryName: (t.categories as { name: string } | null)?.name,
        })),
      },
      error: null,
    })
  })

  // POST /dashboard/insights — on-demand AI insights
  fastify.post('/insights', { preHandler: requireAuth }, async (request, reply) => {
    const userId = request.userId
    const { startDate, endDate } = getPeriodBounds('monthly')

    const { data: txs } = await fastify.supabase
      .from('transactions')
      .select('amount, type, category_id, categories(name)')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .gte('date', startDate)
      .lte('date', endDate)

    const income = (txs ?? []).filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expenses = Math.abs((txs ?? []).filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0))

    const categoryTotals: Record<string, number> = {}
    const categoryNames: Record<string, string> = {}
    for (const tx of (txs ?? []).filter((t) => t.type === 'expense')) {
      const catId = tx.category_id ?? 'uncategorized'
      const catName = (tx.categories as { name: string } | null)?.name ?? 'Uncategorized'
      categoryTotals[catId] = (categoryTotals[catId] ?? 0) + Math.abs(tx.amount)
      categoryNames[catId] = catName
    }

    const topCategories = Object.entries(categoryTotals)
      .map(([id, amount]) => ({ name: categoryNames[id], amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)

    const { netWorth } = await getCurrentNetWorth(fastify.supabase, userId)

    const { data: snapshots } = await fastify.supabase
      .from('net_worth_snapshots')
      .select('net_worth')
      .eq('user_id', userId)
      .order('snapshot_date', { ascending: false })
      .limit(2)

    const prevNetWorth = snapshots?.[1]?.net_worth ?? netWorth
    const netWorthChange = netWorth - prevNetWorth

    const insights = await generateInsights({
      userId,
      monthlyIncome: income,
      monthlyExpenses: expenses,
      topCategories,
      netWorth,
      netWorthChange,
    })

    if (!insights) {
      return reply.code(500).send({ data: null, error: { code: 'AI_ERROR', message: 'Failed to generate insights' } })
    }

    return reply.send({ data: insights, error: null })
  })
}

export default dashboardRoutes
