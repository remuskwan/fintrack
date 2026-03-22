export interface NLParseResult {
  amount: number
  description: string
  merchant?: string
  categorySuggestion?: string
  categoryId?: string
  date: string // ISO date string
  type: 'expense' | 'income'
  confidence: number
  rawInput: string
}

export interface CategorizationResult {
  categoryId: string
  categoryName: string
  confidence: number
  source: 'cache' | 'rule' | 'llm'
}

export interface InsightResult {
  summary: string
  highlights: string[]
  suggestions: string[]
  generatedAt: string
}
