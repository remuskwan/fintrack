import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { ApiResponse, Account } from '@fintrack/types'
import type { CreateAccountInput } from '@fintrack/validators'

export function useAccounts() {
  return useQuery({
    queryKey: ['accounts'],
    queryFn: () => api.get('accounts').json<ApiResponse<Account[]>>(),
  })
}

export function useAccount(id: string) {
  return useQuery({
    queryKey: ['accounts', id],
    queryFn: () => api.get(`accounts/${id}`).json<ApiResponse<Account>>(),
    enabled: !!id,
  })
}

export function useCreateAccount() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateAccountInput) =>
      api.post('accounts', { json: input }).json<ApiResponse<Account>>(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] })
      qc.invalidateQueries({ queryKey: ['net-worth'] })
    },
  })
}
