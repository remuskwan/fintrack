export interface NetWorthSnapshot {
  id: string
  userId: string
  snapshotDate: string
  totalAssets: number
  totalLiabilities: number
  netWorth: number
  accountBreakdown: Record<string, number> // accountId → balance
  createdAt: string
}

export interface NetWorthSummary {
  current: number
  totalAssets: number
  totalLiabilities: number
  changeAmount: number // vs previous snapshot
  changePercent: number
  history: NetWorthSnapshot[]
}
