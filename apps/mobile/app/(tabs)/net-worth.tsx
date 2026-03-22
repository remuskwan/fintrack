import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNetWorth, useNetWorthHistory } from '../../hooks/useNetWorth'
import { formatCurrency } from '@fintrack/utils'

export default function NetWorthScreen() {
  const { data: current, isLoading, refetch, isRefetching } = useNetWorth()
  const { data: history } = useNetWorthHistory(90)

  const nw = current?.data
  const snapshots = history?.data ?? []

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#6366f1" />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Net Worth</Text>
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <Text style={styles.loadingText}>Calculating...</Text>
          </View>
        ) : (
          <>
            <View style={styles.netWorthCard}>
              <Text style={styles.label}>Current Net Worth</Text>
              <Text style={styles.amount}>{formatCurrency(nw?.netWorth ?? 0)}</Text>
            </View>

            <View style={styles.row}>
              <View style={[styles.summaryCard, { marginRight: 8, borderColor: '#22c55e' }]}>
                <Text style={styles.summaryLabel}>Total Assets</Text>
                <Text style={[styles.summaryAmount, { color: '#22c55e' }]}>
                  {formatCurrency(nw?.totalAssets ?? 0)}
                </Text>
              </View>
              <View style={[styles.summaryCard, { marginLeft: 8, borderColor: '#ef4444' }]}>
                <Text style={styles.summaryLabel}>Total Liabilities</Text>
                <Text style={[styles.summaryAmount, { color: '#ef4444' }]}>
                  {formatCurrency(nw?.totalLiabilities ?? 0)}
                </Text>
              </View>
            </View>

            {snapshots.length > 1 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>90-Day History</Text>
                {snapshots.slice(-5).reverse().map((snap) => (
                  <View key={snap.id} style={styles.snapshotRow}>
                    <Text style={styles.snapshotDate}>{snap.snapshotDate}</Text>
                    <Text style={styles.snapshotAmount}>{formatCurrency(snap.netWorth)}</Text>
                  </View>
                ))}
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  loadingText: { color: '#64748b', fontSize: 16 },
  netWorthCard: { margin: 20, marginTop: 0, backgroundColor: '#1e293b', borderRadius: 20, padding: 24 },
  label: { fontSize: 14, color: '#64748b', marginBottom: 4 },
  amount: { fontSize: 40, fontWeight: '800', color: '#f8fafc' },
  row: { flexDirection: 'row', paddingHorizontal: 20 },
  summaryCard: { flex: 1, backgroundColor: '#1e293b', borderRadius: 16, padding: 16, borderWidth: 1 },
  summaryLabel: { fontSize: 13, color: '#64748b' },
  summaryAmount: { fontSize: 20, fontWeight: '700', marginTop: 4 },
  section: { margin: 20, marginTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#f8fafc', marginBottom: 12 },
  snapshotRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  snapshotDate: { color: '#94a3b8', fontSize: 14 },
  snapshotAmount: { color: '#f8fafc', fontSize: 14, fontWeight: '600' },
})
