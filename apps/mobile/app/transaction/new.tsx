import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useCreateTransaction, useParseNaturalLanguage } from '../../hooks/useTransactions'
import { useAccounts } from '../../hooks/useAccounts'
import { useCategories } from '../../hooks/useCategories'
import { today } from '@fintrack/utils'

type Mode = 'manual' | 'natural'
type TxType = 'expense' | 'income'

export default function NewTransactionScreen() {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('manual')
  const [type, setType] = useState<TxType>('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(today())
  const [nlText, setNlText] = useState('')
  const [selectedAccountId, setSelectedAccountId] = useState<string>()
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>()

  const { data: accountsData } = useAccounts()
  const accounts = accountsData?.data ?? []

  const { data: categoriesData } = useCategories()
  const allCategories = categoriesData?.data ?? []
  const filteredCategories = allCategories.filter(
    (c) => c.type === type || c.type === 'both'
  )

  const createTransaction = useCreateTransaction()
  const parseNL = useParseNaturalLanguage()

  async function handleNLParse() {
    if (!nlText.trim()) return
    const result = await parseNL.mutateAsync(nlText)
    const parsed = result.data
    if (parsed) {
      setAmount(String(Math.abs(parsed.amount)))
      setDescription(parsed.description)
      setDate(parsed.date)
      setType(parsed.type as TxType)
      setMode('manual') // Switch to manual to confirm/edit
    }
  }

  async function handleSubmit() {
    const numAmount = parseFloat(amount)
    if (!numAmount || numAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount')
      return
    }
    if (!description.trim()) {
      Alert.alert('Missing description', 'Please enter a description')
      return
    }
    if (!selectedAccountId) {
      Alert.alert('No account', 'Please select an account')
      return
    }

    try {
      await createTransaction.mutateAsync({
        accountId: selectedAccountId,
        amount: type === 'expense' ? -numAmount : numAmount,
        description: description.trim(),
        date,
        type,
        currency: 'USD',
        ...(selectedCategoryId && { categoryId: selectedCategoryId }),
      })
      router.back()
    } catch {
      Alert.alert('Error', 'Failed to save transaction')
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Add Transaction</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Mode toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'manual' && styles.modeBtnActive]}
            onPress={() => setMode('manual')}
          >
            <Text style={[styles.modeBtnText, mode === 'manual' && styles.modeBtnTextActive]}>Manual</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'natural' && styles.modeBtnActive]}
            onPress={() => setMode('natural')}
          >
            <Text style={[styles.modeBtnText, mode === 'natural' && styles.modeBtnTextActive]}>✨ AI Parse</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.form}>
          {mode === 'natural' ? (
            <>
              <Text style={styles.label}>Describe your transaction</Text>
              <TextInput
                style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                placeholder={'e.g. "Spent $25 on coffee at Starbucks yesterday"'}
                placeholderTextColor="#64748b"
                value={nlText}
                onChangeText={setNlText}
                multiline
              />
              <TouchableOpacity
                style={styles.parseBtn}
                onPress={handleNLParse}
                disabled={parseNL.isPending}
              >
                {parseNL.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.parseBtnText}>Parse with AI</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              {/* Type toggle */}
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[styles.typeBtn, type === 'expense' && styles.typeBtnExpense]}
                  onPress={() => { setType('expense'); setSelectedCategoryId(undefined) }}
                >
                  <Text style={[styles.typeBtnText, type === 'expense' && { color: '#fff' }]}>Expense</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, type === 'income' && styles.typeBtnIncome]}
                  onPress={() => { setType('income'); setSelectedCategoryId(undefined) }}
                >
                  <Text style={[styles.typeBtnText, type === 'income' && { color: '#fff' }]}>Income</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Amount</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#64748b"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={styles.input}
                placeholder="What was this for?"
                placeholderTextColor="#64748b"
                value={description}
                onChangeText={setDescription}
              />

              <Text style={styles.label}>Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#64748b"
                value={date}
                onChangeText={setDate}
              />

              <Text style={styles.label}>Account</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                {accounts.map((acc) => (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.accountChip, selectedAccountId === acc.id && styles.accountChipActive]}
                    onPress={() => setSelectedAccountId(acc.id)}
                  >
                    <Text style={[styles.accountChipText, selectedAccountId === acc.id && { color: '#fff' }]}>
                      {acc.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                {filteredCategories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.accountChip, selectedCategoryId === cat.id && styles.accountChipActive]}
                    onPress={() => setSelectedCategoryId(cat.id)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {cat.color && (
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cat.color }} />
                      )}
                      <Text style={[styles.accountChipText, selectedCategoryId === cat.id && { color: '#fff' }]}>
                        {cat.icon ? `${cat.icon} ` : ''}{cat.name}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={[styles.accountChip, { borderStyle: 'dashed' }]}
                  onPress={() => router.push('/categories' as never)}
                >
                  <Text style={styles.accountChipText}>+ Manage</Text>
                </TouchableOpacity>
              </ScrollView>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmit}
                disabled={createTransaction.isPending}
              >
                {createTransaction.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>Save Transaction</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  back: { color: '#6366f1', fontSize: 16, width: 60 },
  title: { fontSize: 18, fontWeight: '700', color: '#f8fafc' },
  modeToggle: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 16, backgroundColor: '#1e293b', borderRadius: 12, padding: 4 },
  modeBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  modeBtnActive: { backgroundColor: '#6366f1' },
  modeBtnText: { color: '#64748b', fontSize: 14, fontWeight: '600' },
  modeBtnTextActive: { color: '#fff' },
  form: { padding: 20, paddingTop: 0 },
  label: { fontSize: 14, fontWeight: '600', color: '#94a3b8', marginBottom: 6, marginTop: 16 },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#f8fafc',
    borderWidth: 1,
    borderColor: '#334155',
  },
  typeToggle: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  typeBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', backgroundColor: '#1e293b', borderRadius: 10 },
  typeBtnExpense: { backgroundColor: '#ef4444' },
  typeBtnIncome: { backgroundColor: '#22c55e' },
  typeBtnText: { color: '#64748b', fontWeight: '600' },
  accountChip: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#1e293b', borderRadius: 10, marginRight: 8, borderWidth: 1, borderColor: '#334155' },
  accountChipActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  accountChipText: { color: '#94a3b8', fontWeight: '500' },
  parseBtn: { backgroundColor: '#6366f1', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  parseBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  submitBtn: { backgroundColor: '#6366f1', borderRadius: 12, paddingVertical: 18, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
})
