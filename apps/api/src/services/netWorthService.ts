import type { SupabaseClient } from '@supabase/supabase-js'
import { today } from '@fintrack/utils'

export async function getCurrentNetWorth(supabase: SupabaseClient, userId: string) {
  const { data: accounts, error } = await supabase
    .from('accounts')
    .select('id, name, current_balance, is_asset')
    .eq('user_id', userId)
    .eq('is_archived', false)
    .is('deleted_at', null)

  if (error) throw error

  const totalAssets = accounts
    .filter((a) => a.is_asset)
    .reduce((sum, a) => sum + (a.current_balance ?? 0), 0)

  const totalLiabilities = accounts
    .filter((a) => !a.is_asset)
    .reduce((sum, a) => sum + Math.abs(a.current_balance ?? 0), 0)

  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    accountBreakdown: Object.fromEntries(accounts.map((a) => [a.id, a.current_balance])),
  }
}

export async function createSnapshot(supabase: SupabaseClient, userId: string) {
  const current = await getCurrentNetWorth(supabase, userId)

  const { data, error } = await supabase
    .from('net_worth_snapshots')
    .upsert(
      {
        user_id: userId,
        snapshot_date: today(),
        total_assets: current.totalAssets,
        total_liabilities: current.totalLiabilities,
        net_worth: current.netWorth,
        account_breakdown: current.accountBreakdown,
      },
      { onConflict: 'user_id,snapshot_date' },
    )
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getNetWorthHistory(
  supabase: SupabaseClient,
  userId: string,
  days = 90,
) {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)

  const { data, error } = await supabase
    .from('net_worth_snapshots')
    .select('*')
    .eq('user_id', userId)
    .gte('snapshot_date', cutoff.toISOString().split('T')[0])
    .order('snapshot_date', { ascending: true })

  if (error) throw error
  return data
}
