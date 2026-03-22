export type TransactionType = 'expense' | 'income' | 'transfer'
export type CategorizationSource = 'manual' | 'llm' | 'rule' | 'plaid'

export interface Transaction {
  id: string
  userId: string
  accountId: string
  categoryId?: string
  amount: number // negative = expense, positive = income
  currency: string
  description: string
  notes?: string
  date: string // ISO date string YYYY-MM-DD
  type: TransactionType
  transferPairId?: string
  merchant?: string
  isRecurring: boolean
  recurringRuleId?: string
  plaidTransactionId?: string
  categorizationSource?: CategorizationSource
  attachments: string[] // receipt URLs
  tags: string[]
  isReviewed: boolean
  createdAt: string
  updatedAt: string
  deletedAt?: string
}

export interface CreateTransactionInput {
  accountId: string
  categoryId?: string
  amount: number
  currency?: string
  description: string
  notes?: string
  date: string
  type: TransactionType
  merchant?: string
  tags?: string[]
}

export interface UpdateTransactionInput {
  categoryId?: string
  amount?: number
  description?: string
  notes?: string
  date?: string
  merchant?: string
  tags?: string[]
  isReviewed?: boolean
}

export interface TransactionFilters {
  accountId?: string
  categoryId?: string
  type?: TransactionType
  startDate?: string
  endDate?: string
  search?: string
  page?: number
  limit?: number
}
