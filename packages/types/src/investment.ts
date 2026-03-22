export type AssetClass = 'stock' | 'etf' | 'mutual_fund' | 'bond' | 'crypto' | 'real_estate' | 'other'

export interface InvestmentHolding {
  id: string
  userId: string
  accountId: string
  symbol: string
  name?: string
  quantity: number
  costBasis?: number
  currentPrice?: number
  currentValue?: number
  assetClass?: AssetClass
  lastSyncedAt?: string
  createdAt: string
  updatedAt: string
}

export interface CreateInvestmentHoldingInput {
  accountId: string
  symbol: string
  name?: string
  quantity: number
  costBasis?: number
  assetClass?: AssetClass
}
