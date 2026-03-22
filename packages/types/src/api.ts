export interface ApiResponse<T> {
  data: T
  meta?: PaginationMeta
  error: null
}

export interface ApiError {
  data: null
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  hasMore: boolean
}

export interface DashboardSummary {
  currentMonth: {
    income: number
    expenses: number
    savings: number
    savingsRate: number
  }
  netWorth: {
    current: number
    changeAmount: number
    changePercent: number
  }
  topExpenseCategories: Array<{
    categoryId: string
    categoryName: string
    amount: number
    percent: number
  }>
  budgetAlerts: Array<{
    budgetId: string
    budgetName: string
    percentUsed: number
    remaining: number
  }>
  recentTransactions: Array<{
    id: string
    description: string
    amount: number
    date: string
    categoryName?: string
  }>
}
