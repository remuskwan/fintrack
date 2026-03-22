import type { SupabaseClient } from '@supabase/supabase-js'
import type { Transaction, CreateTransactionInput, UpdateTransactionInput, TransactionFilters } from '@fintrack/types'

export async function listTransactions(
  supabase: SupabaseClient,
  userId: string,
  filters: TransactionFilters,
) {
  const { accountId, categoryId, type, startDate, endDate, search, page = 1, limit = 50 } = filters
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from('transactions')
    .select('*, categories(name, icon, color), accounts(name, type)', { count: 'exact' })
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (accountId) query = query.eq('account_id', accountId)
  if (categoryId) query = query.eq('category_id', categoryId)
  if (type) query = query.eq('type', type)
  if (startDate) query = query.gte('date', startDate)
  if (endDate) query = query.lte('date', endDate)
  if (search) query = query.ilike('description', `%${search}%`)

  return query
}

export async function createTransaction(
  supabase: SupabaseClient,
  userId: string,
  input: CreateTransactionInput,
) {
  // Transactions and balance update must be atomic
  const { data: transaction, error: txError } = await supabase
    .from('transactions')
    .insert({ ...toDbTransaction(input), user_id: userId })
    .select()
    .single()

  if (txError || !transaction) throw txError ?? new Error('Failed to create transaction')

  // Update account balance
  const balanceDelta = computeBalanceDelta(input.amount, input.type)
  const { error: balanceError } = await supabase.rpc('increment_account_balance', {
    p_account_id: input.accountId,
    p_delta: balanceDelta,
  })

  if (balanceError) {
    // Rollback the transaction insert
    await supabase.from('transactions').delete().eq('id', transaction.id)
    throw balanceError
  }

  return transaction as Transaction
}

export async function updateTransaction(
  supabase: SupabaseClient,
  userId: string,
  transactionId: string,
  input: UpdateTransactionInput,
) {
  const { data, error } = await supabase
    .from('transactions')
    .update(toDbUpdateTransaction(input))
    .eq('id', transactionId)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .select()
    .single()

  if (error) throw error
  return data as Transaction
}

export async function deleteTransaction(
  supabase: SupabaseClient,
  userId: string,
  transactionId: string,
) {
  // Get original to reverse balance
  const { data: original, error: fetchError } = await supabase
    .from('transactions')
    .select('amount, type, account_id')
    .eq('id', transactionId)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single()

  if (fetchError || !original) throw fetchError ?? new Error('Transaction not found')

  // Soft delete
  const { error: deleteError } = await supabase
    .from('transactions')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', transactionId)
    .eq('user_id', userId)

  if (deleteError) throw deleteError

  // Reverse balance effect
  const reverseDelta = -computeBalanceDelta(original.amount, original.type)
  await supabase.rpc('increment_account_balance', {
    p_account_id: original.account_id,
    p_delta: reverseDelta,
  })
}

function computeBalanceDelta(amount: number, type: string): number {
  // Income increases balance, expense decreases it
  if (type === 'income') return Math.abs(amount)
  if (type === 'expense') return -Math.abs(amount)
  return 0 // transfer handled separately
}

function toDbTransaction(input: CreateTransactionInput) {
  return {
    account_id: input.accountId,
    category_id: input.categoryId,
    amount: input.amount,
    currency: input.currency ?? 'USD',
    description: input.description,
    notes: input.notes,
    date: input.date,
    type: input.type,
    merchant: input.merchant,
    tags: input.tags ?? [],
    categorization_source: 'manual',
  }
}

function toDbUpdateTransaction(input: UpdateTransactionInput) {
  return {
    ...(input.categoryId !== undefined && { category_id: input.categoryId }),
    ...(input.description !== undefined && { description: input.description }),
    ...(input.notes !== undefined && { notes: input.notes }),
    ...(input.date !== undefined && { date: input.date }),
    ...(input.merchant !== undefined && { merchant: input.merchant }),
    ...(input.tags !== undefined && { tags: input.tags }),
    ...(input.isReviewed !== undefined && { is_reviewed: input.isReviewed }),
  }
}
