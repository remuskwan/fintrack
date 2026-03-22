import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useBudgets } from '../../hooks/useBudgets'
import { formatCurrency } from '@fintrack/utils'
import type { BudgetProgress } from '@fintrack/types'

function BudgetCard({ item }: { item: BudgetProgress }) {
  const pct = Math.min(item.percentUsed, 100)
  const barColor = pct >= 100 ? '#ef4444' : pct >= item.budget.alertThreshold ? '#f59e0b' : '#22c55e'

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{item.budget.name}</Text>
        <Text style={styles.cardPeriod}>{item.budget.period}</Text>
      </View>
      {item.budget.categoryName && (
        <Text style={styles.cardCategory}>{item.budget.categoryName}</Text>
      )}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardSpent}>{formatCurrency(item.spent)} spent</Text>
        <Text style={styles.cardLimit}>of {formatCurrency(item.budget.amount)}</Text>
      </View>
      {item.isOverBudget && (
        <Text style={styles.overBudget}>Over budget by {formatCurrency(item.spent - item.budget.amount)}</Text>
      )}
    </View>
  )
}

export default function BudgetsScreen() {
  const { data, isLoading } = useBudgets()
  const budgets = data?.data ?? []

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : budgets.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No budgets yet</Text>
          <Text style={styles.emptySubtext}>Add budgets to track your spending limits</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
          {budgets.map((b) => (
            <BudgetCard key={b.budget.id} item={b} />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { padding: 20 },
  title: { fontSize: 28, fontWeight: '800', color: '#f8fafc' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#64748b', fontSize: 16 },
  emptyText: { color: '#64748b', fontSize: 18, marginBottom: 8 },
  emptySubtext: { color: '#475569', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  card: { backgroundColor: '#1e293b', borderRadius: 16, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardName: { fontSize: 17, fontWeight: '700', color: '#f8fafc' },
  cardPeriod: { fontSize: 12, color: '#64748b', textTransform: 'capitalize', backgroundColor: '#0f172a', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  cardCategory: { fontSize: 13, color: '#94a3b8', marginBottom: 12 },
  progressBar: { height: 8, backgroundColor: '#0f172a', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  cardSpent: { fontSize: 14, color: '#f8fafc', fontWeight: '600' },
  cardLimit: { fontSize: 14, color: '#64748b' },
  overBudget: { fontSize: 13, color: '#ef4444', marginTop: 6, fontWeight: '600' },
})
