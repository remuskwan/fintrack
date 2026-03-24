import { useState, useEffect } from 'react'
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
import { useLocalSearchParams, useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useCategories, useUpdateCategory, useDeleteCategory } from '../../hooks/useCategories'

type CatType = 'expense' | 'income' | 'both'

const COLOR_PRESETS = [
  '#FF6B6B', '#FF8E53', '#FFC300', '#2ECC71', '#1ABC9C', '#2196F3',
  '#9B59B6', '#E91E63', '#607D8B', '#FF9800', '#4CAF50', '#00BCD4',
  '#795548', '#F44336', '#8E44AD', '#16A085',
]

const ICON_PRESETS = [
  'utensils', 'shopping-cart', 'car', 'home', 'zap', 'film',
  'bag', 'heart', 'book', 'plane', 'repeat', 'scissors',
  'activity', 'gift', 'briefcase', 'code', 'trending-up', 'key',
  'music', 'coffee', 'star', 'tag', 'globe', 'camera',
]

export default function EditCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { data: categoriesData, isLoading } = useCategories()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

  const category = (categoriesData?.data ?? []).find((c) => c.id === id)

  const [name, setName] = useState('')
  const [type, setType] = useState<CatType>('expense')
  const [selectedIcon, setSelectedIcon] = useState<string>()
  const [selectedColor, setSelectedColor] = useState<string>()
  const [notes, setNotes] = useState('')
  const [tagsText, setTagsText] = useState('')

  useEffect(() => {
    if (category) {
      setName(category.name)
      setType(category.type as CatType)
      setSelectedIcon(category.icon ?? undefined)
      setSelectedColor(category.color ?? undefined)
      setNotes(category.notes ?? '')
      setTagsText((category.tags ?? []).join(', '))
    }
  }, [category?.id])

  function handleDelete() {
    Alert.alert('Delete Category', `Delete "${name}"? Transactions using it will become uncategorized.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteCategory.mutateAsync(id)
          router.back()
        },
      },
    ])
  }

  async function handleSubmit() {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Please enter a category name')
      return
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    try {
      await updateCategory.mutateAsync({
        id,
        name: name.trim(),
        ...(selectedIcon && { icon: selectedIcon }),
        ...(selectedColor && { color: selectedColor }),
        notes: notes.trim() || undefined,
        tags,
      })
      router.back()
    } catch {
      Alert.alert('Error', 'Failed to update category')
    }
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color="#6366f1" style={{ marginTop: 60 }} />
      </SafeAreaView>
    )
  }

  if (!category) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Category not found</Text>
      </SafeAreaView>
    )
  }

  if (category.is_system) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{category.name}</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.readOnlyCard}>
          {category.color && (
            <View style={[styles.largeColorDot, { backgroundColor: category.color }]} />
          )}
          <Text style={styles.readOnlyName}>{category.icon ? `${category.icon} ` : ''}{category.name}</Text>
          <Text style={styles.readOnlyType}>Type: {category.type}</Text>
          <Text style={styles.readOnlyNote}>System categories cannot be edited</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Edit Category</Text>
          <TouchableOpacity onPress={handleDelete}>
            <Text style={styles.deleteHeader}>Delete</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.form}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Category name"
            placeholderTextColor="#64748b"
            value={name}
            onChangeText={setName}
            maxLength={100}
          />

          <Text style={styles.label}>Type</Text>
          <View style={styles.typeToggle}>
            {(['expense', 'income', 'both'] as CatType[]).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.typeBtnText, type === t && { color: '#fff' }]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Icon</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
            {ICON_PRESETS.map((icon) => (
              <TouchableOpacity
                key={icon}
                style={[styles.iconChip, selectedIcon === icon && styles.iconChipActive]}
                onPress={() => setSelectedIcon(selectedIcon === icon ? undefined : icon)}
              >
                <Text style={[styles.iconChipText, selectedIcon === icon && { color: '#fff' }]}>
                  {icon}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Color</Text>
          <View style={styles.colorGrid}>
            {COLOR_PRESETS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorSwatchActive,
                ]}
                onPress={() => setSelectedColor(selectedColor === color ? undefined : color)}
              />
            ))}
          </View>

          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            placeholder="Add notes about this category"
            placeholderTextColor="#64748b"
            value={notes}
            onChangeText={setNotes}
            multiline
            maxLength={500}
          />

          <Text style={styles.label}>Tags (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Comma-separated tags, e.g. food, work, personal"
            placeholderTextColor="#64748b"
            value={tagsText}
            onChangeText={setTagsText}
          />
          {tagsText.trim().length > 0 && (
            <View style={styles.tagPreview}>
              {tagsText.split(',').map((t) => t.trim()).filter(Boolean).map((tag, i) => (
                <View key={i} style={styles.tagBadge}>
                  <Text style={styles.tagBadgeText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={updateCategory.isPending}
          >
            {updateCategory.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitBtnText}>Save Changes</Text>
            )}
          </TouchableOpacity>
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
  deleteHeader: { color: '#ef4444', fontSize: 16, fontWeight: '600' },
  form: { padding: 20, paddingTop: 0, paddingBottom: 40 },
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
  typeToggle: { flexDirection: 'row', gap: 8 },
  typeBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', backgroundColor: '#1e293b', borderRadius: 10 },
  typeBtnActive: { backgroundColor: '#6366f1' },
  typeBtnText: { color: '#64748b', fontWeight: '600' },
  iconChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  iconChipActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  iconChipText: { color: '#94a3b8', fontSize: 12, fontWeight: '500' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorSwatch: { width: 36, height: 36, borderRadius: 18 },
  colorSwatchActive: { borderWidth: 3, borderColor: '#f8fafc' },
  tagPreview: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tagBadge: { backgroundColor: '#334155', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  tagBadgeText: { color: '#94a3b8', fontSize: 12 },
  submitBtn: { backgroundColor: '#6366f1', borderRadius: 12, paddingVertical: 18, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  errorText: { color: '#ef4444', fontSize: 16, textAlign: 'center', marginTop: 60 },
  readOnlyCard: { backgroundColor: '#1e293b', borderRadius: 20, padding: 24, alignItems: 'center', margin: 20 },
  largeColorDot: { width: 24, height: 24, borderRadius: 12, marginBottom: 12 },
  readOnlyName: { color: '#f8fafc', fontSize: 22, fontWeight: '700', marginBottom: 4 },
  readOnlyType: { color: '#94a3b8', fontSize: 14, marginBottom: 12 },
  readOnlyNote: { color: '#64748b', fontSize: 13, fontStyle: 'italic' },
})
