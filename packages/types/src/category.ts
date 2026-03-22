export type CategoryType = 'expense' | 'income' | 'both'

export interface Category {
  id: string
  userId?: string // null = system default
  name: string
  type: CategoryType
  icon?: string
  color?: string
  parentId?: string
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
}

export interface UpdateCategoryInput {
  name?: string
  icon?: string
  color?: string
}
