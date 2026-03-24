export type CategoryType = 'expense' | 'income' | 'both'

export interface Category {
  id: string
  userId?: string // null = system default
  name: string
  type: CategoryType
  icon?: string
  color?: string
  parentId?: string
  notes?: string
  tags: string[]
  isSystem: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateCategoryInput {
  name: string
  type: CategoryType
  icon?: string
  color?: string
  parentId?: string
  notes?: string
  tags?: string[]
}

export interface UpdateCategoryInput {
  name?: string
  icon?: string
  color?: string
  notes?: string
  tags?: string[]
}
