export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly'

export interface Budget {
  id: string
  userId: string
  categoryId?: string // null = overall budget
  name: string
  amount: number
  period: BudgetPeriod
  startDate: string
  endDate?: string
  rollover: boolean
  alertThreshold: number // percentage (e.g. 80 = alert at 80% spent)
  createdAt: string
  updatedAt: string
}

export interface BudgetProgress {
  budget: Budget
  spent: number
  remaining: number
  percentUsed: number
  isOverBudget: boolean
  categoryName?: string
}

export interface CreateBudgetInput {
  categoryId?: string
  name: string
  amount: number
  period: BudgetPeriod
  startDate: string
  endDate?: string
  rollover?: boolean
  alertThreshold?: number
}

export interface UpdateBudgetInput {
  name?: string
  amount?: number
  period?: BudgetPeriod
  endDate?: string
  rollover?: boolean
  alertThreshold?: number
}
