import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { ApiResponse, DashboardSummary } from '@fintrack/types'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('dashboard').json<ApiResponse<DashboardSummary>>(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}
