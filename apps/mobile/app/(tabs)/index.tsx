import { ScrollView, View, Text, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useDashboard } from '../../hooks/useDashboard'
import { formatCurrency, formatCompact } from '@fintrack/utils'
import { useAuthStore } from '../../stores/authStore'

export default function DashboardScreen() {
  const router = useRouter()
  const { user, signOut } = useAuthStore()
  const { data, isLoading, refetch, isRefetching } = useDashboard()
  const summary = data?.data

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#6366f1" />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
          <TouchableOpacity onPress={signOut} style={styles.signOutBtn}>
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>
        </View>

        {/* Net Worth Card */}
        <View style={styles.netWorthCard}>
          <Text style={styles.netWorthLabel}>Net Worth</Text>
          {isLoading ? (
            <Text style={styles.loadingText}>Loading...</Text>
          ) : (
            <>
              <Text style={styles.netWorthAmount}>
                {formatCurrency(summary?.netWorth.current ?? 0)}
              </Text>
              <Text
                style={[
                  styles.netWorthChange,
                  { color: (summary?.netWorth.changeAmount ?? 0) >= 0 ? '#22c55e' : '#ef4444' },
                ]}
              >
                {(summary?.netWorth.changeAmount ?? 0) >= 0 ? '+' : ''}
                {formatCompact(summary?.netWorth.changeAmount ?? 0)} this month
              </Text>
            </>
          )}
        </View>

        {/* Monthly Summary */}
        <View style={styles.row}>
          <View style={[styles.summaryCard, { marginRight: 8 }]}>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryAmount, { color: '#22c55e' }]}>
              {formatCompact(summary?.currentMonth.income ?? 0)}
            </Text>
          </View>
          <View style={[styles.summaryCard, { marginLeft: 8 }]}>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryAmount, { color: '#ef4444' }]}>
              {formatCompact(summary?.currentMonth.expenses ?? 0)}
            </Text>
          </View>
        </View>

        {/* Savings Rate */}
        {summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Savings Rate</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(summary.currentMonth.savingsRate, 100)}%` },
                ]}
              />
            </View>
            <Text style={styles.savingsText}>
              {summary.currentMonth.savingsRate.toFixed(1)}% of income saved
            </Text>
          </View>
        )}

        {/* Top Categories */}
        {(summary?.topExpenseCategories?.length ?? 0) > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Spending</Text>
            {summary!.topExpenseCategories.map((cat) => (
              <View key={cat.categoryId} style={styles.categoryRow}>
                <Text style={styles.categoryName}>{cat.categoryName}</Text>
                <Text style={styles.categoryAmount}>{formatCurrency(cat.amount)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent Transactions */}
        {(summary?.recentTransactions?.length ?? 0) > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            {summary!.recentTransactions.map((tx) => (
              <View key={tx.id} style={styles.txRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txDesc} numberOfLines={1}>{tx.description}</Text>
                  <Text style={styles.txCat}>{tx.categoryName ?? 'Uncategorized'}</Text>
                </View>
                <Text style={[styles.txAmount, { color: tx.amount < 0 ? '#ef4444' : '#22c55e' }]}>
                  {tx.amount < 0 ? '-' : '+'}{formatCurrency(Math.abs(tx.amount))}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Quick Add Button */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/transaction/new')}
        >
          <Text style={styles.fabText}>+ Add Transaction</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 0 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#f8fafc' },
  email: { fontSize: 13, color: '#64748b', marginTop: 2 },
  signOutBtn: { padding: 8 },
  signOutText: { color: '#6366f1', fontSize: 14 },
  loadingText: { fontSize: 28, color: '#475569', marginTop: 8 },
  netWorthCard: {
    margin: 20,
    backgroundColor: '#6366f1',
    borderRadius: 20,
    padding: 24,
  },
  netWorthLabel: { fontSize: 14, color: '#e0e7ff', marginBottom: 4 },
  netWorthAmount: { fontSize: 40, fontWeight: '800', color: '#fff' },
  netWorthChange: { fontSize: 14, marginTop: 4 },
  row: { flexDirection: 'row', paddingHorizontal: 20 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
  },
  summaryLabel: { fontSize: 13, color: '#64748b' },
  summaryAmount: { fontSize: 22, fontWeight: '700', marginTop: 4 },
  section: { margin: 20, marginTop: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#f8fafc', marginBottom: 12 },
  seeAll: { color: '#6366f1', fontSize: 14 },
  progressBar: { height: 8, backgroundColor: '#1e293b', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#22c55e', borderRadius: 4 },
  savingsText: { fontSize: 13, color: '#64748b', marginTop: 6 },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  categoryName: { color: '#cbd5e1', fontSize: 15 },
  categoryAmount: { color: '#f8fafc', fontSize: 15, fontWeight: '600' },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  txDesc: { color: '#f8fafc', fontSize: 15, fontWeight: '500' },
  txCat: { color: '#64748b', fontSize: 13, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '700' },
  fab: {
    margin: 20,
    backgroundColor: '#6366f1',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '700' },
})
