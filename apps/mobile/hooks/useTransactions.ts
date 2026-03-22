import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { ApiResponse, Transaction, PaginationMeta } from '@fintrack/types'
import type { CreateTransactionInput, TransactionFilters } from '@fintrack/validators'

export function useTransactions(filters: Partial<TransactionFilters> = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined) params.set(k, String(v))
  })

  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () =>
      api.get('transactions', { searchParams: params }).json<ApiResponse<Transaction[]> & { meta: PaginationMeta }>(),
  })
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: ['transactions', id],
    queryFn: () => api.get(`transactions/${id}`).json<ApiResponse<Transaction>>(),
    enabled: !!id,
  })
}

export function useCreateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateTransactionInput) =>
      api.post('transactions', { json: input }).json<ApiResponse<Transaction>>(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] })
      qc.invalidateQueries({ queryKey: ['accounts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`transactions/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] })
      qc.invalidateQueries({ queryKey: ['accounts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useParseNaturalLanguage() {
  return useMutation({
    mutationFn: (text: string) =>
      api.post('transactions/parse', { json: { text } }).json<ApiResponse<import('@fintrack/types').NLParseResult>>(),
  })
}
