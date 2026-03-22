import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { ApiResponse, NetWorthSnapshot } from '@fintrack/types'

interface NetWorthCurrent {
  totalAssets: number
  totalLiabilities: number
  netWorth: number
  accountBreakdown: Record<string, number>
}

export function useNetWorth() {
  return useQuery({
    queryKey: ['net-worth'],
    queryFn: () => api.get('net-worth').json<ApiResponse<NetWorthCurrent>>(),
  })
}

export function useNetWorthHistory(days = 90) {
  return useQuery({
    queryKey: ['net-worth', 'history', days],
    queryFn: () =>
      api.get('net-worth/history', { searchParams: { days } }).json<ApiResponse<NetWorthSnapshot[]>>(),
  })
}
