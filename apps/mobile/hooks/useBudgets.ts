import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { ApiResponse, BudgetProgress } from '@fintrack/types'
import type { CreateBudgetInput } from '@fintrack/validators'

export function useBudgets() {
  return useQuery({
    queryKey: ['budgets'],
    queryFn: () => api.get('budgets').json<ApiResponse<BudgetProgress[]>>(),
  })
}

export function useCreateBudget() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateBudgetInput) =>
      api.post('budgets', { json: input }).json<ApiResponse<unknown>>(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }),
  })
}

export function useDeleteBudget() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`budgets/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }),
  })
}
