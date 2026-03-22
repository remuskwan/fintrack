import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAccounts } from '../../hooks/useAccounts'
import { formatCurrency } from '@fintrack/utils'
import type { Account } from '@fintrack/types'

const accountTypeLabels: Record<string, string> = {
  checking: 'Checking',
  savings: 'Savings',
  credit_card: 'Credit Card',
  investment: 'Investment',
  cash: 'Cash',
  crypto: 'Crypto',
  loan: 'Loan',
  other: 'Other',
}

function AccountCard({ account }: { account: Account }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={[styles.iconCircle, { backgroundColor: account.color ?? '#6366f1' }]}>
          <Text style={styles.iconText}>{account.name[0].toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.accountName}>{account.name}</Text>
          <Text style={styles.accountType}>
            {account.institution ? `${account.institution} · ` : ''}
            {accountTypeLabels[account.type] ?? account.type}
          </Text>
        </View>
      </View>
      <Text
        style={[
          styles.balance,
          { color: account.currentBalance >= 0 ? '#f8fafc' : '#ef4444' },
        ]}
      >
        {formatCurrency(account.currentBalance)}
      </Text>
    </View>
  )
}

export default function AccountsScreen() {
  const { data, isLoading, refetch, isRefetching } = useAccounts()
  const accounts = data?.data ?? []

  const assets = accounts.filter((a) => a.isAsset)
  const liabilities = accounts.filter((a) => !a.isAsset)

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Accounts</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#6366f1" />}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {isLoading ? (
          <View style={styles.center}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : (
          <>
            {assets.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Assets</Text>
                {assets.map((a) => <AccountCard key={a.id} account={a} />)}
              </View>
            )}
            {liabilities.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Liabilities</Text>
                {liabilities.map((a) => <AccountCard key={a.id} account={a} />)}
              </View>
            )}
            {accounts.length === 0 && (
              <View style={styles.center}>
                <Text style={styles.emptyText}>No accounts yet</Text>
                <Text style={styles.emptySubtext}>Add accounts to track your finances</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { padding: 20 },
  title: { fontSize: 28, fontWeight: '800', color: '#f8fafc' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  loadingText: { color: '#64748b', fontSize: 16 },
  emptyText: { color: '#64748b', fontSize: 18, marginBottom: 8 },
  emptySubtext: { color: '#475569', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  section: { paddingHorizontal: 20, marginBottom: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  card: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1e293b', borderRadius: 14, padding: 14, marginBottom: 8 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  accountName: { fontSize: 16, fontWeight: '600', color: '#f8fafc' },
  accountType: { fontSize: 13, color: '#64748b', marginTop: 2 },
  balance: { fontSize: 17, fontWeight: '700' },
})
