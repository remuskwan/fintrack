export type AccountType =
  | 'checking'
  | 'savings'
  | 'credit_card'
  | 'investment'
  | 'cash'
  | 'crypto'
  | 'loan'
  | 'other'

export interface Account {
  id: string
  userId: string
  name: string
  type: AccountType
  institution?: string
  currency: string
  currentBalance: number
  isAsset: boolean
  isManual: boolean
  plaidAccountId?: string
  plaidItemId?: string
  color?: string
  icon?: string
  isArchived: boolean
  createdAt: string
  updatedAt: string
  deletedAt?: string
}

export interface CreateAccountInput {
  name: string
  type: AccountType
  institution?: string
  currency?: string
  currentBalance?: number
  isAsset?: boolean
  color?: string
  icon?: string
}

export interface UpdateAccountInput {
  name?: string
  institution?: string
  currentBalance?: number
  color?: string
  icon?: string
  isArchived?: boolean
}
