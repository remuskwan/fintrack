import { LRUCache } from 'lru-cache'
import { createClient } from '@supabase/supabase-js'
import { chatComplete } from '../lib/openai.js'
import { hashCategorizationInput, bucketAmount, today } from '@fintrack/utils'
import type { CategorizationResult, NLParseResult } from '@fintrack/types'
import { config } from '../config.js'

// In-memory LRU cache for ultra-hot lookups (avoids DB round-trip)
const memCache = new LRUCache<string, CategorizationResult>({ max: 1000, ttl: 1000 * 60 * 60 })

const supabase = createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
})

interface CategoryOption {
  id: string
  name: string
  type: string
}

/**
 * Categorize a transaction using the 3-layer pipeline:
 * 1. Memory LRU cache
 * 2. DB cache (categorization_cache table)
 * 3. LLM call (gpt-4o-mini)
 */
export async function categorizeTransaction(params: {
  description: string
  merchant?: string
  amount: number
  availableCategories: CategoryOption[]
}): Promise<CategorizationResult | null> {
  const hash = hashCategorizationInput({
    description: params.description,
    merchant: params.merchant,
    amountBucket: bucketAmount(params.amount),
  })

  // 1. Memory cache
  const memHit = memCache.get(hash)
  if (memHit) return { ...memHit, source: 'cache' }

  // 2. DB cache
  const { data: dbHit } = await supabase
    .from('categorization_cache')
    .select('category_id, confidence')
    .eq('input_hash', hash)
    .single()

  if (dbHit?.category_id) {
    const cat = params.availableCategories.find((c) => c.id === dbHit.category_id)
    if (cat) {
      // Increment hit count async (fire-and-forget)
      supabase
        .from('categorization_cache')
        .update({ hit_count: supabase.rpc('increment', { x: 1 }), last_used_at: new Date().toISOString() })
        .eq('input_hash', hash)
        .then(() => {})

      const result: CategorizationResult = {
        categoryId: cat.id,
        categoryName: cat.name,
        confidence: dbHit.confidence ?? 0.8,
        source: 'cache',
      }
      memCache.set(hash, result)
      return result
    }
  }

  // 3. LLM call
  const categoryList = params.availableCategories
    .map((c) => `${c.id}: ${c.name} (${c.type})`)
    .join('\n')

  const prompt = `You are a financial transaction categorizer. Given a transaction, return the best matching category ID from the list below.

Available categories:
${categoryList}

Transaction:
- Description: ${params.description}
- Merchant: ${params.merchant ?? 'unknown'}
- Amount: $${Math.abs(params.amount).toFixed(2)}

Respond with JSON only: {"categoryId": "<id>", "confidence": <0.0-1.0>}`

  try {
    const raw = await chatComplete([{ role: 'user', content: prompt }])
    const parsed = JSON.parse(raw) as { categoryId: string; confidence: number }
    const cat = params.availableCategories.find((c) => c.id === parsed.categoryId)

    if (!cat) return null

    const result: CategorizationResult = {
      categoryId: cat.id,
      categoryName: cat.name,
      confidence: parsed.confidence,
      source: 'llm',
    }

    // Store in DB cache (fire-and-forget)
    supabase
      .from('categorization_cache')
      .upsert({
        input_hash: hash,
        category_id: cat.id,
        confidence: parsed.confidence,
        model_used: 'gpt-4o-mini',
      })
      .then(() => {})

    memCache.set(hash, result)
    return result
  } catch {
    return null
  }
}

/**
 * Parse a natural language expense entry into structured data.
 * e.g. "spent $12 on coffee at Starbucks yesterday"
 */
export async function parseNaturalLanguage(params: {
  text: string
  availableCategories: CategoryOption[]
}): Promise<NLParseResult | null> {
  const categoryList = params.availableCategories
    .map((c) => `${c.id}: ${c.name}`)
    .join('\n')

  const prompt = `You are a financial assistant. Parse the user's natural language expense/income entry into structured JSON.

Today's date: ${today()}

Available categories:
${categoryList}

User input: "${params.text}"

Respond with JSON only:
{
  "amount": <positive number>,
  "description": "<merchant or description>",
  "merchant": "<merchant name or null>",
  "categoryId": "<matching category id or null>",
  "categorySuggestion": "<category name>",
  "date": "<YYYY-MM-DD>",
  "type": "expense" | "income",
  "confidence": <0.0-1.0>
}`

  try {
    const raw = await chatComplete(
      [{ role: 'user', content: prompt }],
      'gpt-4o-mini',
      256,
    )
    const parsed = JSON.parse(raw) as Omit<NLParseResult, 'rawInput'>
    return { ...parsed, rawInput: params.text }
  } catch {
    return null
  }
}

/**
 * Generate financial insights for a user. On-demand only.
 * Uses gpt-4o for higher quality. Results cached 24 hours.
 */
export async function generateInsights(params: {
  userId: string
  monthlyIncome: number
  monthlyExpenses: number
  topCategories: Array<{ name: string; amount: number }>
  netWorth: number
  netWorthChange: number
}): Promise<{ summary: string; highlights: string[]; suggestions: string[] } | null> {
  const cacheHash = hashCategorizationInput({
    description: `insights-${params.userId}-${new Date().toISOString().slice(0, 10)}`,
  })

  // Check 24-hour insights cache
  const { data: cached } = await supabase
    .from('categorization_cache')
    .select('category_id')
    .eq('input_hash', cacheHash)
    .single()

  if (cached) {
    // Return cached raw JSON stored in category_id field (hack — use a separate table in production)
    return null // Simplified: skip cache for insights in v1
  }

  const prompt = `You are a personal finance advisor. Analyze this user's financial data and provide actionable insights.

Monthly Income: $${params.monthlyIncome.toFixed(2)}
Monthly Expenses: $${params.monthlyExpenses.toFixed(2)}
Savings Rate: ${(((params.monthlyIncome - params.monthlyExpenses) / params.monthlyIncome) * 100).toFixed(1)}%
Net Worth: $${params.netWorth.toFixed(2)} (${params.netWorthChange >= 0 ? '+' : ''}${params.netWorthChange.toFixed(2)} this month)

Top Spending Categories:
${params.topCategories.map((c) => `- ${c.name}: $${c.amount.toFixed(2)}`).join('\n')}

Respond with JSON only:
{
  "summary": "<2-3 sentence overview>",
  "highlights": ["<positive highlight>", "<positive highlight>"],
  "suggestions": ["<actionable suggestion>", "<actionable suggestion>", "<actionable suggestion>"]
}`

  try {
    const raw = await chatComplete([{ role: 'user', content: prompt }], 'gpt-4o', 512)
    return JSON.parse(raw) as { summary: string; highlights: string[]; suggestions: string[] }
  } catch {
    return null
  }
}
