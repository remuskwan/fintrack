import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTransaction, useDeleteTransaction } from '../../hooks/useTransactions'
import { formatCurrency, formatDate } from '@fintrack/utils'

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { data, isLoading } = useTransaction(id)
  const deleteTransaction = useDeleteTransaction()

  const tx = data?.data

  function handleDelete() {
    Alert.alert('Delete Transaction', 'This cannot be undone. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTransaction.mutateAsync(id)
          router.back()
        },
      },
    ])
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    )
  }

  if (!tx) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Transaction not found</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Transaction</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Text style={styles.delete}>Delete</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>{tx.type === 'income' ? 'Income' : 'Expense'}</Text>
          <Text style={[styles.amount, { color: tx.amount < 0 ? '#ef4444' : '#22c55e' }]}>
            {tx.amount < 0 ? '-' : '+'}{formatCurrency(Math.abs(tx.amount))}
          </Text>
          <Text style={styles.date}>{formatDate(tx.date)}</Text>
        </View>

        <View style={styles.details}>
          <DetailRow label="Description" value={tx.description} />
          {tx.merchant && <DetailRow label="Merchant" value={tx.merchant} />}
          {tx.notes && <DetailRow label="Notes" value={tx.notes} />}
          <DetailRow label="Category" value={(tx as unknown as { categories?: { name: string } }).categories?.name ?? 'Uncategorized'} />
          <DetailRow label="Account" value={(tx as unknown as { accounts?: { name: string } }).accounts?.name ?? 'Unknown'} />
          {tx.tags.length > 0 && <DetailRow label="Tags" value={tx.tags.join(', ')} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  back: { color: '#6366f1', fontSize: 16 },
  title: { fontSize: 18, fontWeight: '700', color: '#f8fafc' },
  delete: { color: '#ef4444', fontSize: 16 },
  loadingText: { color: '#64748b', fontSize: 16, textAlign: 'center', marginTop: 60 },
  errorText: { color: '#ef4444', fontSize: 16, textAlign: 'center', marginTop: 60 },
  content: { padding: 20 },
  amountCard: { backgroundColor: '#1e293b', borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 20 },
  amountLabel: { fontSize: 14, color: '#64748b', marginBottom: 4 },
  amount: { fontSize: 48, fontWeight: '800' },
  date: { fontSize: 14, color: '#64748b', marginTop: 8 },
  details: { backgroundColor: '#1e293b', borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#0f172a' },
  rowLabel: { color: '#64748b', fontSize: 15 },
  rowValue: { color: '#f8fafc', fontSize: 15, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
})
