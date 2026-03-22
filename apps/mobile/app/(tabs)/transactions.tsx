import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native'
import { FlashList } from '@shopify/flash-list'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { useTransactions, useDeleteTransaction } from '../../hooks/useTransactions'
import { formatCurrency } from '@fintrack/utils'
import type { Transaction } from '@fintrack/types'

function TransactionItem({
  item,
  onDelete,
}: {
  item: Transaction
  onDelete: (id: string) => void
}) {
  const router = useRouter()
  return (
    <TouchableOpacity style={styles.txItem} onPress={() => router.push(`/transaction/${item.id}`)}>
      <View style={{ flex: 1 }}>
        <Text style={styles.txDesc} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.txDate}>{item.date}</Text>
      </View>
      <Text style={[styles.txAmount, { color: item.amount < 0 ? '#ef4444' : '#22c55e' }]}>
        {item.amount < 0 ? '-' : '+'}{formatCurrency(Math.abs(item.amount))}
      </Text>
    </TouchableOpacity>
  )
}

export default function TransactionsScreen() {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const { data, isLoading } = useTransactions({ search: search || undefined, limit: 50 })
  const deleteTransaction = useDeleteTransaction()

  const transactions = data?.data ?? []

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/transaction/new')}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search transactions..."
        placeholderTextColor="#64748b"
        value={search}
        onChangeText={setSearch}
      />

      {isLoading ? (
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : transactions.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No transactions yet</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => router.push('/transaction/new')}
          >
            <Text style={styles.emptyBtnText}>Add your first transaction</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlashList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TransactionItem
              item={item}
              onDelete={(id) => deleteTransaction.mutate(id)}
            />
          )}
          estimatedItemSize={72}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: '800', color: '#f8fafc' },
  addBtn: { width: 40, height: 40, backgroundColor: '#6366f1', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { color: '#fff', fontSize: 24, fontWeight: '300', lineHeight: 28 },
  searchInput: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#f8fafc',
    marginHorizontal: 20,
    marginBottom: 8,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#64748b', fontSize: 16 },
  emptyText: { color: '#64748b', fontSize: 18, marginBottom: 16 },
  emptyBtn: { backgroundColor: '#6366f1', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  emptyBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  txDesc: { color: '#f8fafc', fontSize: 15, fontWeight: '500' },
  txDate: { color: '#64748b', fontSize: 13, marginTop: 2 },
  txAmount: { fontSize: 16, fontWeight: '700' },
})
