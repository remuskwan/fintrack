import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useCategories, useDeleteCategory } from '../../hooks/useCategories'

export default function CategoriesScreen() {
  const router = useRouter()
  const { data, isLoading } = useCategories()
  const deleteCategory = useDeleteCategory()

  const categories = data?.data ?? []
  const userCategories = categories.filter((c) => !c.is_system)
  const systemCategories = categories.filter((c) => c.is_system)

  function handleDelete(id: string, name: string) {
    Alert.alert('Delete Category', `Delete "${name}"? Transactions using it will become uncategorized.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteCategory.mutateAsync(id),
      },
    ])
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color="#6366f1" style={{ marginTop: 60 }} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Categories</Text>
        <TouchableOpacity onPress={() => router.push('/categories/new' as never)}>
          <Text style={styles.addBtn}>+ New</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* User categories */}
        {userCategories.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Your Categories</Text>
            <View style={styles.card}>
              {userCategories.map((cat, i) => (
                <View
                  key={cat.id}
                  style={[styles.row, i < userCategories.length - 1 && styles.rowBorder]}
                >
                  <TouchableOpacity
                    style={styles.rowContent}
                    onPress={() => router.push(`/categories/${cat.id}` as never)}
                  >
                    <View style={styles.rowLeft}>
                      {cat.color && (
                        <View style={[styles.colorDot, { backgroundColor: cat.color }]} />
                      )}
                      <View>
                        <Text style={styles.catName}>
                          {cat.icon ? `${cat.icon} ` : ''}{cat.name}
                        </Text>
                        <Text style={styles.catType}>{cat.type}</Text>
                      </View>
                    </View>
                    <Text style={styles.editText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(cat.id, cat.name)}
                  >
                    <Text style={styles.deleteText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        )}

        {/* System categories */}
        <Text style={styles.sectionTitle}>Default Categories</Text>
        <View style={styles.card}>
          {systemCategories.map((cat, i) => (
            <View
              key={cat.id}
              style={[styles.row, i < systemCategories.length - 1 && styles.rowBorder]}
            >
              <View style={styles.rowContent}>
                <View style={styles.rowLeft}>
                  {cat.color && (
                    <View style={[styles.colorDot, { backgroundColor: cat.color }]} />
                  )}
                  <View>
                    <Text style={styles.catName}>
                      {cat.icon ? `${cat.icon} ` : ''}{cat.name}
                    </Text>
                    <Text style={styles.catType}>{cat.type}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  back: { color: '#6366f1', fontSize: 16, width: 60 },
  title: { fontSize: 18, fontWeight: '700', color: '#f8fafc' },
  addBtn: { color: '#6366f1', fontSize: 16, fontWeight: '600' },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 8, marginTop: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
  card: { backgroundColor: '#1e293b', borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#0f172a' },
  rowContent: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  catName: { color: '#f8fafc', fontSize: 15, fontWeight: '500' },
  catType: { color: '#64748b', fontSize: 12, marginTop: 2 },
  editText: { color: '#6366f1', fontSize: 14, fontWeight: '500' },
  deleteBtn: { paddingHorizontal: 16, paddingVertical: 14 },
  deleteText: { color: '#ef4444', fontSize: 20, fontWeight: '700' },
})
